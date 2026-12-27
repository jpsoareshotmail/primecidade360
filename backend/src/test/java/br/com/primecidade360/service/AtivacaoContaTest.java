package br.com.primecidade360.service;

import br.com.primecidade360.dto.CadastroRequest;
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

    private final CadastroService cadastro = new CadastroService(
            usuarios, municipios, mock(MunicipioIbgeRepository.class), aceites, encoder, email);
    private final UsuarioService equipe = new UsuarioService(usuarios, municipios, encoder, email, aceites);

    private final Municipio cidade = Municipio.builder().id(UUID.randomUUID()).nome("A").estado("SP").build();
    private final Usuario usuario = Usuario.builder().id(UUID.randomUUID()).nome("Ana").email("ana@a.gov.br")
            .senhaHash("x").perfil(Usuario.Perfil.ADMIN).municipio(cidade).ativo(false).tokenAtivacao("t")
            .tokenAtivacaoExpiracao(LocalDateTime.now().plusHours(1)).build();

    @BeforeEach
    void preparar() {
        when(usuarios.findByTokenAtivacao("t")).thenReturn(Optional.of(usuario));
        when(usuarios.findByEmail("ana@a.gov.br")).thenReturn(Optional.of(usuario));
        when(usuarios.findById(usuario.getId())).thenReturn(Optional.of(usuario));
    }

    private void cadastroPublico() {
        when(aceites.existsByUsuarioId(usuario.getId())).thenReturn(true);
    }

    private void cidadeJaTemAdministrador() {
        when(usuarios.existeAdministrador(eq(cidade.getId()), any())).thenReturn(true);
    }

    @Test
    void cadastroPublicoNaoCriaAdminEmPrefeituraJaCadastrada() {
        cidadeJaTemAdministrador();
        when(municipios.findByNomeIgnoreCaseAndEstadoIgnoreCase(any(), any())).thenReturn(Optional.of(cidade));
        CadastroRequest req = new CadastroRequest();
        req.setEmail("intruso@x.com");
        req.setMunicipio("A");
        req.setEstado("SP");
        assertThrows(IllegalStateException.class, () -> cadastro.cadastrar(req));
        verify(usuarios, never()).save(any());
    }

    @Test
    void primeiroCadastroAtivaMasOSegundoNao() {
        cadastroPublico();
        cadastro.ativarConta("t");
        assertTrue(usuario.getAtivo());

        usuario.setAtivo(false);
        usuario.setTokenAtivacaoExpiracao(LocalDateTime.now().plusHours(1));
        cidadeJaTemAdministrador();
        assertThrows(IllegalStateException.class, () -> cadastro.ativarConta("t"));
        assertFalse(usuario.getAtivo());
    }

    @Test
    void contaDesativadaNaoSeReativa() {
        cadastroPublico();
        usuario.setAtivo(true);
        when(usuarios.countByMunicipioIdAndPerfilInAndAtivoTrue(any(), any())).thenReturn(2L);
        UpdateUsuarioRequest req = new UpdateUsuarioRequest();
        req.setNome("Ana");
        req.setEmail("ana@a.gov.br");
        req.setPerfil("ADMIN");
        req.setAtivo(false);
        equipe.atualizar(usuario.getId(), req, cidade.getId());

        assertNull(usuario.getTokenAtivacao());
        cadastro.reenviarAtivacao("ana@a.gov.br");
        assertNull(usuario.getTokenAtivacao());
        verifyNoInteractions(email);
        assertThrows(IllegalArgumentException.class, () -> cadastro.ativarConta("t"));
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
        cadastro.reenviarAtivacao("ana@a.gov.br");
        verify(email).enviarConviteEquipe(eq("ana@a.gov.br"), any(), any(), any(), contains("/ativar/membro?token="));

        cadastroPublico();
        cadastro.reenviarAtivacao("ana@a.gov.br");
        verify(email).enviarAtivacaoConta(eq("ana@a.gov.br"), any(), any(), any(), contains("/ativar?token="));
    }

    @Test
    void reenvioNaoRevelaSeOEmailExiste() {
        assertDoesNotThrow(() -> cadastro.reenviarAtivacao("ninguem@x.com"));
        verifyNoInteractions(email);
    }

    @Test
    void cadaLinkSoAtivaOSeuTipoDeConta() {
        assertThrows(IllegalArgumentException.class, () -> cadastro.ativarConta("t"));
        cadastroPublico();
        assertThrows(IllegalArgumentException.class, () -> equipe.ativarMembro("t", "Senha@123"));
    }
}
