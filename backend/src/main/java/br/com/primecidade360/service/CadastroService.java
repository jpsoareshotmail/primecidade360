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

    private static final String MUNICIPIO_JA_CADASTRADO =
            "Este município já possui um administrador. Peça a ele um convite para a equipe.";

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

        if (usuarioRepository.existeAdministrador(municipio.getId(), UsuarioService.ADMIN_TIER)) {
            throw new IllegalStateException(MUNICIPIO_JA_CADASTRADO);
        }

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

        // Sem prazo = conta já ativada e depois desativada pela equipe; sem aceite = convite de membro
        if (usuario.getTokenAtivacaoExpiracao() == null || !aceiteTermosRepository.existsByUsuarioId(usuario.getId())) {
            throw new IllegalArgumentException("Token de ativação inválido");
        }

        if (LocalDateTime.now().isAfter(usuario.getTokenAtivacaoExpiracao())) {
            throw new IllegalStateException("Token de ativação expirado. Solicite um novo cadastro.");
        }

        if (usuario.getMunicipio() != null) {
            UUID municipioId = usuario.getMunicipio().getId();
            municipioRepository.travar(municipioId);
            if (usuarioRepository.existeAdministrador(municipioId, UsuarioService.ADMIN_TIER)) {
                throw new IllegalStateException(MUNICIPIO_JA_CADASTRADO);
            }
        }

        usuario.setAtivo(true);
        usuario.setTokenAtivacaoExpiracao(null); // mantém token para detectar "já ativado" em visitas repetidas
        usuarioRepository.save(usuario);
        log.info("Conta ativada: {}", usuario.getEmail());
    }

    /**
     * Reenvia o link sempre para o e-mail já cadastrado. Não informa se a conta existe,
     * e ignora contas ativas ou desativadas pela equipe.
     */
    @Transactional
    public void reenviarAtivacao(String email) {
        Usuario usuario = usuarioRepository.findByEmail(email).orElse(null);
        if (usuario == null || usuario.getAtivo() || usuario.getTokenAtivacaoExpiracao() == null) {
            log.info("Reenvio de ativação ignorado: não há cadastro pendente");
            return;
        }

        boolean convidado = !aceiteTermosRepository.existsByUsuarioId(usuario.getId());
        String token = UUID.randomUUID().toString();
        usuario.setTokenAtivacao(token);
        usuario.setTokenAtivacaoExpiracao(LocalDateTime.now().plusHours(convidado ? 72 : 24));
        usuarioRepository.save(usuario);

        String nomeMun = usuario.getMunicipio() != null ? usuario.getMunicipio().getNome() : "";
        String siglaUf = usuario.getMunicipio() != null ? usuario.getMunicipio().getEstado() : "";
        if (convidado) {
            emailService.enviarConviteEquipe(email, usuario.getNome(), nomeMun, siglaUf,
                    baseUrl + "/ativar/membro?token=" + token);
        } else {
            emailService.enviarAtivacaoConta(email, usuario.getNome(), nomeMun, siglaUf,
                    baseUrl + "/ativar?token=" + token);
        }
        log.info("Reenvio de ativação para: {}", email);
    }
}
