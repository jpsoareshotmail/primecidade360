package br.com.primecidade360.service;

import br.com.primecidade360.config.CidadeInstalada;
import br.com.primecidade360.dto.CadastroCidadaoRequest;
import br.com.primecidade360.entity.*;
import br.com.primecidade360.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class ContaServiceTest {

    private static final String SENHA = "Senha@123";
    private static final LocalDate NASCIMENTO = LocalDate.of(1990, 1, 1);

    private final UsuarioRepository usuarios = mock(UsuarioRepository.class);
    private final CidadaoRepository cidadaos = mock(CidadaoRepository.class);
    private final CodigoSenhaRepository codigos = mock(CodigoSenhaRepository.class);
    private final MunicipioRepository municipios = mock(MunicipioRepository.class);
    private final MunicipeRepository municipes = mock(MunicipeRepository.class);
    private final PasswordEncoder codificador = mock(PasswordEncoder.class);
    private final EmailService email = mock(EmailService.class);
    private final CidadeInstalada cidade = mock(CidadeInstalada.class);
    private final Municipio a = Municipio.builder().id(UUID.randomUUID()).nome("A").estado("SP").build();
    private final ContaService service = new ContaService(usuarios, cidadaos, codigos, mock(AceiteTermosRepository.class),
            municipios, municipes, codificador, email, cidade);

    private Usuario usuario;
    private Cidadao cidadao;
    private CodigoSenha salvo;

    /** Guarda em memória o que o serviço grava. */
    @BeforeEach
    void preparar() {
        when(cidade.getId()).thenReturn(a.getId());
        when(cidade.eh(a.getId())).thenReturn(true);
        when(municipios.getReferenceById(a.getId())).thenReturn(a);
        when(codificador.encode(any())).thenAnswer(i -> "hash:" + i.getArgument(0));
        when(usuarios.save(any())).thenAnswer(i -> { usuario = i.getArgument(0); if (usuario.getId() == null) usuario.setId(UUID.randomUUID()); return usuario; });
        when(usuarios.conta(any(), anyBoolean())).thenAnswer(i -> Optional.ofNullable(usuario).filter(u -> u.getEmail().equals(i.getArgument(0))
                && (u.getPerfil() == Usuario.Perfil.CIDADAO) == i.<Boolean>getArgument(1)));
        when(usuarios.findById(any())).thenAnswer(i -> Optional.ofNullable(usuario));
        when(cidadaos.save(any())).thenAnswer(i -> cidadao = i.getArgument(0));
        when(cidadaos.findById(any())).thenAnswer(i -> Optional.ofNullable(cidadao));
        when(codigos.save(any())).thenAnswer(i -> salvo = i.getArgument(0));
        when(codigos.findById(any())).thenAnswer(i -> Optional.ofNullable(salvo));
        when(codigos.contarTentativa(any(), anyInt(), any())).thenAnswer(i -> {
            if (salvo == null || salvo.getTentativas() >= i.<Integer>getArgument(1) || !salvo.getExpiraEm().isAfter(i.getArgument(2))) return 0;
            salvo.setTentativas(salvo.getTentativas() + 1);
            return 1;
        });
        doAnswer(i -> salvo = null).when(codigos).delete(any());
    }

    private void cadastrar(String cpf) {
        service.cadastrar(new CadastroCidadaoRequest("Ana", cpf, NASCIMENTO, " Ana@a.br ", "", true), "ip", "nav");
    }

    private String codigoEnviado() {
        ArgumentCaptor<String> codigo = ArgumentCaptor.forClass(String.class);
        verify(email, atLeastOnce()).enviarCodigoSenha(eq("ana@a.br"), any(), any(), codigo.capture(), anyInt(), anyBoolean());
        return codigo.getValue();
    }

    private void definir(String codigo, String senha) {
        service.definirSenha("ana@a.br", codigo, senha, true);
    }

    private void passouUmMinuto() {
        salvo.setCriadoEm(LocalDateTime.now().minusSeconds(61));
    }

    private void registroMunicipal(String emailRegistrado, LocalDate nascimento) {
        when(municipes.findByMunicipioIdAndCpf(a.getId(), "529.982.247-25")).thenReturn(Optional.of(
                Municipe.builder().nome("Ana").email(emailRegistrado).dataNascimento(nascimento).ativo(true).build()));
    }

    @Test
    void contaSoAbreComOCodigoDoEmailQueValeUmaVez() {
        cadastrar("529.982.247-25");
        assertFalse(usuario.getAtivo());
        assertEquals(Usuario.Perfil.CIDADAO, usuario.getPerfil());
        String codigo = codigoEnviado();
        assertTrue(codigo.matches("\\d{6}"));
        assertNotEquals(codigo, salvo.getCodigo(), "o banco guarda só o resumo");

        definir(codigo, SENHA);
        assertTrue(usuario.getAtivo());
        assertEquals("hash:" + SENHA, usuario.getSenhaHash());
        assertThrows(ResponseStatusException.class, () -> definir(codigo, SENHA));
    }

    @Test
    void recusaCpfInvalidoSenhaFracaECodigoVencido() {
        assertThrows(ResponseStatusException.class, () -> cadastrar("529.982.247-24"));
        assertThrows(ResponseStatusException.class, () -> cadastrar("111.111.111-11"));
        cadastrar("529.982.247-25");
        assertThrows(ResponseStatusException.class, () -> definir(codigoEnviado(), "fraca"));
        salvo.setExpiraEm(LocalDateTime.now().minusMinutes(1));
        assertThrows(ResponseStatusException.class, () -> definir(codigoEnviado(), SENHA));
        assertFalse(usuario.getAtivo());
    }

    @Test
    void identidadeSoSeConfirmaSozinhaSeEmailENascimentoBatem() {
        registroMunicipal("ANA@a.br", NASCIMENTO);
        cadastrar("52998224725");
        assertNull(cidadao.getVerificadoEm());
        definir(codigoEnviado(), SENHA);
        assertNotNull(cidadao.getVerificadoEm());
    }

    @Test
    void usarOCpfDeOutraPessoaNaoLiberaOsDadosDela() {
        registroMunicipal("dono@a.br", NASCIMENTO);
        cadastrar("52998224725");
        definir(codigoEnviado(), SENHA);
        assertTrue(usuario.getAtivo());
        assertNull(cidadao.getVerificadoEm());
    }

    @Test
    void contaBloqueadaNaoVoltaPeloCodigo() {
        cadastrar("52998224725");
        definir(codigoEnviado(), SENHA);
        usuario.setAtivo(false);
        clearInvocations(email);
        service.pedirCodigo("ana@a.br", true);
        cadastrar("52998224725");
        assertFalse(service.retomarCadastro("ana@a.br"));
        verifyNoInteractions(email);
    }

    @Test
    void servidorSeCadastraComoCidadaoSemMudarAContaDaEquipe() {
        Usuario servidor = Usuario.builder().id(UUID.randomUUID()).nome("Servidor").email("ana@a.br").senhaHash("antiga")
                .perfil(Usuario.Perfil.ADMIN).municipio(a).ativo(true).build();
        usuario = servidor;
        cadastrar("52998224725");
        assertNotSame(servidor, usuario);
        assertEquals(Usuario.Perfil.CIDADAO, usuario.getPerfil());
        definir(codigoEnviado(), SENHA);
        assertEquals("antiga", servidor.getSenhaHash());
    }

    @Test
    void cadastroRepetidoNaoMudaAContaPronta() {
        cadastrar("52998224725");
        definir(codigoEnviado(), SENHA);
        cadastrar("11144477735");
        assertEquals("52998224725", cidadao.getCpf());
        verify(email).enviarCodigoSenha(any(), any(), any(), any(), anyInt(), eq(false));
    }

    @Test
    void naoEnviaVariosCodigosSeguidos() {
        cadastrar("52998224725");
        service.pedirCodigo("ana@a.br", true);
        service.pedirCodigo("ninguem@a.br", true);
        verify(email, times(1)).enviarCodigoSenha(any(), any(), any(), any(), anyInt(), anyBoolean());
    }

    @Test
    void codigoTravaDepoisDeCincoErros() {
        cadastrar("52998224725");
        String certo = codigoEnviado();
        String errado = certo.equals("000000") ? "000001" : "000000";
        for (int i = 0; i < 5; i++) assertThrows(ResponseStatusException.class, () -> definir(errado, SENHA));
        assertThrows(ResponseStatusException.class, () -> definir(certo, SENHA));
        assertFalse(usuario.getAtivo());
    }

    @Test
    void tentarEntrarNoMeioDoCadastroEnviaOutroCodigo() {
        cadastrar("52998224725");
        String primeiro = codigoEnviado();
        assertTrue(service.retomarCadastro("Ana@a.br"));
        verify(email, times(1)).enviarCodigoSenha(any(), any(), any(), any(), anyInt(), anyBoolean());

        passouUmMinuto();
        assertTrue(service.retomarCadastro("ana@a.br"));
        verify(email, times(2)).enviarCodigoSenha(any(), any(), any(), any(), anyInt(), anyBoolean());
        String segundo = codigoEnviado();
        if (!primeiro.equals(segundo)) assertThrows(ResponseStatusException.class, () -> definir(primeiro, SENHA));
        definir(segundo, SENHA);
        assertTrue(usuario.getAtivo());
        assertFalse(service.retomarCadastro("ana@a.br"), "cadastro concluído entra com a senha");
    }

    @Test
    void enviaNoMaximoDezCodigosPorDia() {
        cadastrar("52998224725");
        for (int i = 0; i < 15; i++) { passouUmMinuto(); service.pedirCodigo("ana@a.br", true); }
        verify(email, times(10)).enviarCodigoSenha(any(), any(), any(), any(), anyInt(), anyBoolean());
    }

    @Test
    void trocaDeSenhaExigeAAtualEUmaNovaForte() {
        usuario = Usuario.builder().id(UUID.randomUUID()).email("s@a.gov.br").perfil(Usuario.Perfil.ADMIN).ativo(true).senhaHash("hash:" + SENHA).build();
        when(codificador.matches(any(), any())).thenAnswer(i -> ("hash:" + i.getArgument(0)).equals(i.getArgument(1)));
        UUID id = usuario.getId();
        assertThrows(ResponseStatusException.class, () -> service.trocarSenha(id, "Errada@1", "Nova@1234"));
        assertThrows(ResponseStatusException.class, () -> service.trocarSenha(id, SENHA, "fraca"));
        assertThrows(ResponseStatusException.class, () -> service.trocarSenha(id, SENHA, SENHA));
        assertEquals("hash:" + SENHA, usuario.getSenhaHash());
        service.trocarSenha(id, SENHA, "Nova@1234");
        assertEquals("hash:Nova@1234", usuario.getSenhaHash());
    }
}
