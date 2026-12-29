package br.com.primecidade360.service;

import br.com.primecidade360.dto.UpdateUsuarioRequest;
import br.com.primecidade360.entity.Municipio;
import br.com.primecidade360.entity.Usuario;
import br.com.primecidade360.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class AtivacaoContaTest {

    private final UsuarioRepository usuarios = mock(UsuarioRepository.class);
    private final MunicipioRepository municipios = mock(MunicipioRepository.class);
    private final AceiteTermosRepository aceites = mock(AceiteTermosRepository.class);
    private final PasswordEncoder encoder = mock(PasswordEncoder.class);
    private final EmailService email = mock(EmailService.class);

    private final UsuarioService equipe = new UsuarioService(usuarios, municipios, encoder, email, aceites);

    private final Municipio cidade = Municipio.builder().id(UUID.randomUUID()).nome("A").estado("SP").build();
    private final Usuario usuario = Usuario.builder().id(UUID.randomUUID()).nome("Ana").email("ana@a.gov.br")
            .senhaHash("x").perfil(Usuario.Perfil.ADMIN).municipio(cidade).ativo(false).tokenAtivacao("t")
            .tokenAtivacaoExpiracao(LocalDateTime.now().plusHours(1)).build();

    @BeforeEach
    void preparar() {
        when(usuarios.findByTokenAtivacao("t")).thenReturn(Optional.of(usuario));
        when(usuarios.conta("ana@a.gov.br", false)).thenReturn(Optional.of(usuario));
        when(usuarios.findById(usuario.getId())).thenReturn(Optional.of(usuario));
    }

    /** Conta criada pelo antigo cadastro aberto, que não existe mais. */
    private void cadastroPublico() {
        when(aceites.existsByUsuarioId(usuario.getId())).thenReturn(true);
    }

    @Test
    void contaDesativadaNaoSeReativa() {
        usuario.setAtivo(true);
        when(usuarios.countByMunicipioIdAndPerfilInAndAtivoTrue(any(), any())).thenReturn(2L);
        UpdateUsuarioRequest req = new UpdateUsuarioRequest();
        req.setNome("Ana");
        req.setEmail("ana@a.gov.br");
        req.setPerfil("ADMIN");
        req.setAtivo(false);
        equipe.atualizar(usuario.getId(), req, cidade.getId());

        assertNull(usuario.getTokenAtivacao());
        equipe.reenviarAtivacao("ana@a.gov.br");
        assertNull(usuario.getTokenAtivacao());
        verifyNoInteractions(email);
        assertThrows(IllegalArgumentException.class, () -> equipe.ativarMembro("t", "Senha@123"));
    }

    @Test
    void naoDesativaOUnicoAdministrador() {
        usuario.setAtivo(true);
        when(usuarios.countByMunicipioIdAndPerfilInAndAtivoTrue(any(), any())).thenReturn(1L);
        UpdateUsuarioRequest req = new UpdateUsuarioRequest();
        req.setNome("Ana");
        req.setEmail("ana@a.gov.br");
        req.setPerfil("ADMIN");
        req.setAtivo(false);
        assertThrows(IllegalStateException.class, () -> equipe.atualizar(usuario.getId(), req, cidade.getId()));
    }

    @Test
    void reenvioVaiParaOEmailCadastradoComOLinkCerto() {
        equipe.reenviarAtivacao("ana@a.gov.br");
        verify(email).enviarConviteEquipe(eq("ana@a.gov.br"), any(), any(), any(), contains("/ativar/membro?token="));
    }

    @Test
    void cadastroAbertoAntigoNaoViraAdministrador() {
        cadastroPublico();
        equipe.reenviarAtivacao("ana@a.gov.br");
        verifyNoInteractions(email);
        assertThrows(IllegalArgumentException.class, () -> equipe.ativarMembro("t", "Senha@123"));
        assertFalse(usuario.getAtivo());
    }

    @Test
    void reenvioNaoRevelaSeOEmailExiste() {
        assertDoesNotThrow(() -> equipe.reenviarAtivacao("ninguem@x.com"));
        verifyNoInteractions(email);
    }
}
