package br.com.primecidade360.service;

import br.com.primecidade360.dto.CreateUsuarioRequest;
import br.com.primecidade360.dto.UpdateUsuarioRequest;
import br.com.primecidade360.dto.UsuarioDto;
import br.com.primecidade360.entity.Municipio;
import br.com.primecidade360.entity.Usuario;
import br.com.primecidade360.repository.MunicipioRepository;
import br.com.primecidade360.repository.AceiteTermosRepository;
import br.com.primecidade360.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class UsuarioService {

    static final List<Usuario.Perfil> ADMIN_TIER = Arrays.asList(
        Usuario.Perfil.PREFEITO, Usuario.Perfil.VICE_PREFEITO,
        Usuario.Perfil.SECRETARIO, Usuario.Perfil.ADMIN
    );

    private final UsuarioRepository usuarioRepository;
    private final MunicipioRepository municipioRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final AceiteTermosRepository aceiteTermosRepository;

    @Value("${app.base-url:http://localhost:5173}")
    private String baseUrl;

    public List<UsuarioDto> listar(UUID municipioId) {
        return usuarioRepository.findByMunicipioIdOrderByNomeAsc(municipioId)
                .stream().filter(u -> u.getPerfil() != Usuario.Perfil.CIDADAO).map(this::toDto).collect(Collectors.toList());
    }

    @Transactional
    public UsuarioDto criar(CreateUsuarioRequest req, UUID municipioId, String municipioNome, String municipioEstado) {
        String email = req.getEmail().trim().toLowerCase();

        if (usuarioRepository.existsByEmailAndPerfilNot(email, Usuario.Perfil.CIDADAO)) {
            throw new IllegalStateException("E-mail já está em uso");
        }

        Usuario.Perfil perfil = parsePerfil(req.getPerfil());
        Municipio municipio = municipioRepository.findById(municipioId)
                .orElseThrow(() -> new IllegalStateException("Município não encontrado"));

        String token = UUID.randomUUID().toString();

        Usuario usuario = Usuario.builder()
                .nome(req.getNome().trim())
                .email(email)
                .senhaHash(passwordEncoder.encode(UUID.randomUUID().toString()))
                .perfil(perfil)
                .municipio(municipio)
                .ativo(false)
                .tokenAtivacao(token)
                .tokenAtivacaoExpiracao(LocalDateTime.now().plusHours(72))
                .build();

        usuarioRepository.save(usuario);
        log.info("Novo membro convidado: {} ({}) para município {}", email, perfil, municipioId);

        String linkAtivacao = baseUrl + "/ativar/membro?token=" + token;
        emailService.enviarConviteEquipe(email, req.getNome().trim(), municipioNome, municipioEstado, linkAtivacao);

        return toDto(usuario);
    }

    @Transactional
    public UsuarioDto atualizar(UUID id, UpdateUsuarioRequest req, UUID municipioId) {
        Usuario usuario = buscarDoMunicipio(id, municipioId);

        String novoEmail = req.getEmail().trim().toLowerCase();
        if (!novoEmail.equals(usuario.getEmail()) && usuarioRepository.existsByEmailAndPerfilNotAndIdNot(novoEmail, Usuario.Perfil.CIDADAO, id)) {
            throw new IllegalStateException("E-mail já está em uso");
        }

        Usuario.Perfil perfilAtual = usuario.getPerfil();
        Usuario.Perfil perfilNovo  = parsePerfil(req.getPerfil());

        boolean estavaAtivo = usuario.getAtivo();
        boolean deixaDeAdministrar = !perfilNovo.isAdminTier() || !req.getAtivo();
        if (estavaAtivo && perfilAtual.isAdminTier() && deixaDeAdministrar
                && usuarioRepository.countByMunicipioIdAndPerfilInAndAtivoTrue(municipioId, ADMIN_TIER) <= 1) {
            throw new IllegalStateException("Não é possível rebaixar ou desativar o único administrador do município");
        }

        usuario.setNome(req.getNome().trim());
        usuario.setEmail(novoEmail);
        usuario.setPerfil(perfilNovo);
        usuario.setAtivo(req.getAtivo());
        if (estavaAtivo && !req.getAtivo()) {
            // Impede que a pessoa se reative com um link de ativação antigo ou novo
            usuario.setTokenAtivacao(null);
            usuario.setTokenAtivacaoExpiracao(null);
        }

        usuarioRepository.save(usuario);
        log.info("Usuário atualizado: {} ({})", novoEmail, req.getPerfil());

        return toDto(usuario);
    }

    @Transactional
    public void remover(UUID id, UUID municipioId, UUID solicitanteId) {
        if (id.equals(solicitanteId)) {
            throw new IllegalStateException("Você não pode remover sua própria conta");
        }

        Usuario usuario = buscarDoMunicipio(id, municipioId);

        if (usuario.getPerfil().isAdminTier()
                && usuarioRepository.countByMunicipioIdAndPerfilIn(municipioId, ADMIN_TIER) <= 1) {
            throw new IllegalStateException("Não é possível remover o único administrador do município");
        }

        usuarioRepository.delete(usuario);
        log.info("Usuário removido: {} do município {}", id, municipioId);
    }

    @Transactional
    public void reenviarConvite(UUID id, UUID municipioId) {
        Usuario usuario = buscarDoMunicipio(id, municipioId);

        if (usuario.getAtivo()) {
            throw new IllegalStateException("Usuário já ativou a conta");
        }

        String token = UUID.randomUUID().toString();
        usuario.setTokenAtivacao(token);
        usuario.setTokenAtivacaoExpiracao(LocalDateTime.now().plusHours(72));
        usuarioRepository.save(usuario);

        String municipioNome = usuario.getMunicipio().getNome();
        String municipioEstado = usuario.getMunicipio().getEstado();
        String linkAtivacao = baseUrl + "/ativar/membro?token=" + token;
        emailService.enviarConviteEquipe(usuario.getEmail(), usuario.getNome(), municipioNome, municipioEstado, linkAtivacao);
        log.info("Convite reenviado para: {} do município {}", usuario.getEmail(), municipioId);
    }

    @Transactional
    public void ativarMembro(String token, String senha) {
        Usuario usuario = usuarioRepository.findByTokenAtivacao(token)
                .orElseThrow(() -> new IllegalArgumentException("Token de ativação inválido ou já utilizado"));

        if (usuario.getAtivo()) {
            throw new ContaJaAtivaException("Conta já ativada");
        }

        // Sem prazo = conta desativada pela equipe; com aceite = cadastro público antigo, que não existe mais
        if (usuario.getTokenAtivacaoExpiracao() == null || aceiteTermosRepository.existsByUsuarioId(usuario.getId())) {
            throw new IllegalArgumentException("Token de ativação inválido ou já utilizado");
        }

        if (LocalDateTime.now().isAfter(usuario.getTokenAtivacaoExpiracao())) {
            throw new IllegalStateException("Token de ativação expirado. Solicite um novo convite.");
        }

        usuario.setSenhaHash(passwordEncoder.encode(senha));
        usuario.setAtivo(true);
        usuario.setTokenAtivacaoExpiracao(null);
        usuarioRepository.save(usuario);
        log.info("Membro ativado: {}", usuario.getEmail());
    }

    /**
     * Reenvia o convite para o e-mail já cadastrado. Não informa se a conta existe,
     * e ignora contas ativas ou desativadas pela equipe.
     */
    @Transactional
    public void reenviarAtivacao(String email) {
        usuarioRepository.conta(email, false)
                .filter(u -> !u.getAtivo() && u.getTokenAtivacaoExpiracao() != null && u.getMunicipio() != null)
                .filter(u -> !aceiteTermosRepository.existsByUsuarioId(u.getId()))
                .ifPresentOrElse(u -> reenviarConvite(u.getId(), u.getMunicipio().getId()),
                        () -> log.info("Reenvio de ativação ignorado: não há convite pendente"));
    }

    private Usuario buscarDoMunicipio(UUID id, UUID municipioId) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado"));
        if (usuario.getPerfil() == Usuario.Perfil.CIDADAO) throw new IllegalArgumentException("Usuário não encontrado");
        if (usuario.getMunicipio() == null || !usuario.getMunicipio().getId().equals(municipioId)) {
            throw new IllegalArgumentException("Usuário não pertence a este município");
        }
        return usuario;
    }

    private Usuario.Perfil parsePerfil(String perfil) {
        // Cidadão se cadastra pelo site e não faz parte da equipe
        return Arrays.stream(Usuario.Perfil.values())
                .filter(p -> p != Usuario.Perfil.CIDADAO && p.name().equalsIgnoreCase(perfil)).findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Perfil inválido: " + perfil));
    }

    private UsuarioDto toDto(Usuario u) {
        return UsuarioDto.builder()
                .id(u.getId())
                .nome(u.getNome())
                .email(u.getEmail())
                .perfil(u.getPerfil().name())
                .ativo(u.getAtivo())
                .criadoEm(u.getCriadoEm() != null ? u.getCriadoEm().toString() : null)
                .build();
    }
}
