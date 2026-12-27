package br.com.primecidade360.service;

import br.com.primecidade360.dto.CadastroRequest;
import br.com.primecidade360.entity.AceiteTermos;
import br.com.primecidade360.entity.Municipio;
import br.com.primecidade360.entity.MunicipioIbge;
import br.com.primecidade360.entity.Usuario;
import br.com.primecidade360.repository.AceiteTermosRepository;
import br.com.primecidade360.repository.MunicipioIbgeRepository;
import br.com.primecidade360.repository.MunicipioRepository;
import br.com.primecidade360.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class CadastroService {

    private final UsuarioRepository usuarioRepository;
    private final MunicipioRepository municipioRepository;
    private final MunicipioIbgeRepository municipioIbgeRepository;
    private final AceiteTermosRepository aceiteTermosRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    @Value("${app.base-url:http://localhost:5173}")
    private String baseUrl;

    @Transactional
    public void cadastrar(CadastroRequest req) {
        String email = req.getEmail().trim().toLowerCase();

        if (usuarioRepository.existsByEmail(email)) {
            throw new IllegalStateException("E-mail já cadastrado");
        }

        Municipio municipio = municipioRepository
                .findByNomeIgnoreCaseAndEstadoIgnoreCase(req.getMunicipio(), req.getEstado())
                .orElseGet(() -> {
                    Municipio.MunicipioBuilder builder = Municipio.builder()
                            .nome(req.getMunicipio())
                            .estado(req.getEstado().toUpperCase())
                            .cnpj(req.getCnpj());

                    municipioIbgeRepository
                            .findByNmMunIgnoreCaseAndSiglaUfIgnoreCase(req.getMunicipio(), req.getEstado())
                            .ifPresent(ibge -> builder
                                    .codigoIbge(ibge.getCdMun())
                                    .populacao(ibge.getPopulacao())
                                    .areaKm2(ibge.getAreaKm2()));

                    return municipioRepository.save(builder.build());
                });

        // Update CNPJ if the municipio already exists but CNPJ was missing
        if (municipio.getCnpj() == null && req.getCnpj() != null) {
            municipio.setCnpj(req.getCnpj());
            municipioRepository.save(municipio);
        }

        String token = UUID.randomUUID().toString();

        Usuario usuario = Usuario.builder()
                .nome(req.getResponsavel().trim())
                .email(email)
                .senhaHash(passwordEncoder.encode(req.getSenha()))
                .perfil(Usuario.Perfil.ADMIN)
                .municipio(municipio)
                .ativo(false)
                .tokenAtivacao(token)
                .tokenAtivacaoExpiracao(LocalDateTime.now().plusHours(24))
                .build();

        usuarioRepository.save(usuario);

        aceiteTermosRepository.save(AceiteTermos.builder()
                .usuario(usuario)
                .ip(req.getIp())
                .userAgent(req.getUserAgent())
                .build());

        log.info("Novo cadastro criado: {} - {}/{}", email, req.getMunicipio(), req.getEstado());

        String linkAtivacao = baseUrl + "/ativar?token=" + token;
        emailService.enviarAtivacaoConta(email, req.getResponsavel(), req.getMunicipio(), req.getEstado(), linkAtivacao);
    }

    @Transactional
    public void ativarConta(String token) {
        // Verifica se a conta já foi ativada anteriormente pelo mesmo token (token já limpo)
        Usuario usuario = usuarioRepository.findByTokenAtivacao(token)
                .orElseThrow(() -> new IllegalArgumentException("Token de ativação inválido"));

        if (usuario.getAtivo()) {
            throw new ContaJaAtivaException("Conta já ativada");
        }

        if (LocalDateTime.now().isAfter(usuario.getTokenAtivacaoExpiracao())) {
            throw new IllegalStateException("Token de ativação expirado. Solicite um novo cadastro.");
        }

        usuario.setAtivo(true);
        usuario.setTokenAtivacaoExpiracao(null); // mantém token para detectar "já ativado" em visitas repetidas
        usuarioRepository.save(usuario);
        log.info("Conta ativada: {}", usuario.getEmail());
    }

    @Transactional
    public void reenviarAtivacao(String email, String novoEmail) {
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("E-mail não encontrado"));

        if (usuario.getAtivo()) {
            throw new IllegalStateException("Conta já está ativa");
        }

        if (novoEmail != null && !novoEmail.isBlank()) {
            String normalizado = novoEmail.trim().toLowerCase();
            if (!normalizado.equals(email) && usuarioRepository.existsByEmail(normalizado)) {
                throw new IllegalStateException("Novo e-mail já está em uso");
            }
            usuario.setEmail(normalizado);
        }

        String token = UUID.randomUUID().toString();
        usuario.setTokenAtivacao(token);
        usuario.setTokenAtivacaoExpiracao(LocalDateTime.now().plusHours(24));
        usuarioRepository.save(usuario);

        String destEmail = usuario.getEmail();
        String nomeMun = usuario.getMunicipio() != null ? usuario.getMunicipio().getNome() : "";
        String siglaUf  = usuario.getMunicipio() != null ? usuario.getMunicipio().getEstado() : "";
        String linkAtivacao = baseUrl + "/ativar?token=" + token;
        emailService.enviarAtivacaoConta(destEmail, usuario.getNome(), nomeMun, siglaUf, linkAtivacao);
        log.info("Reenvio de ativação para: {}", destEmail);
    }
}
