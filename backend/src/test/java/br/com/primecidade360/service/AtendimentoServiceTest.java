package br.com.primecidade360.service;

import br.com.primecidade360.config.CidadeInstalada;
import br.com.primecidade360.dto.AndamentoRequest;
import br.com.primecidade360.dto.AtendimentoRequest;
import br.com.primecidade360.dto.AtendimentoResponse;
import br.com.primecidade360.entity.*;
import br.com.primecidade360.entity.Atendimento.*;
import br.com.primecidade360.entity.AtendimentoAndamento.Acao;
import br.com.primecidade360.repository.*;
import br.com.primecidade360.security.AcessoMunicipio;
import br.com.primecidade360.security.UsuarioAutenticado;
import org.junit.jupiter.api.*;
import org.mockito.ArgumentCaptor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class AtendimentoServiceTest {

    private final Municipio a = Municipio.builder().id(UUID.randomUUID()).nome("A").build();
    private final Municipio b = Municipio.builder().id(UUID.randomUUID()).nome("B").build();
    private final BCryptPasswordEncoder codificador = new BCryptPasswordEncoder(4);

    private final AtendimentoRepository atendimentos = mock(AtendimentoRepository.class);
    private final AtendimentoAndamentoRepository andamentos = mock(AtendimentoAndamentoRepository.class);
    private final AtendimentoAnexoRepository anexos = mock(AtendimentoAnexoRepository.class);
    private final MunicipioRepository municipios = mock(MunicipioRepository.class);
    private final UsuarioRepository usuarios = mock(UsuarioRepository.class);
    private final SetorRepository setores = mock(SetorRepository.class);
    private final AvisoCidadaoService avisos = mock(AvisoCidadaoService.class);
    private final CidadeInstalada cidade = mock(CidadeInstalada.class);
    private final AcessoMunicipio acesso = new AcessoMunicipio(cidade);
    private final AtendimentoService service = new AtendimentoService(atendimentos, andamentos, anexos, municipios, usuarios,
            new SetorService(setores, acesso), new AnexoService(anexos), avisos, acesso, codificador);

    @BeforeEach
    void preparar() {
        when(cidade.eh(a.getId())).thenReturn(true);
        when(municipios.findById(a.getId())).thenReturn(Optional.of(a));
        when(municipios.findById(b.getId())).thenReturn(Optional.of(b));
        when(andamentos.save(any())).thenAnswer(i -> i.getArgument(0));
    }

    @AfterEach
    void sair() {
        SecurityContextHolder.clearContext();
    }

    private void logar(Usuario.Perfil perfil, Municipio municipio) {
        var u = new UsuarioAutenticado(Usuario.builder().id(UUID.randomUUID()).email("u@x.br").senhaHash("x")
                .perfil(perfil).municipio(municipio).build());
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(u, null, u.getAuthorities()));
        when(usuarios.getReferenceById(u.getId())).thenReturn(Usuario.builder().id(u.getId()).nome("Conta").build());
    }

    private Atendimento existente(Municipio municipio, Tipo tipo) {
        Atendimento x = Atendimento.builder().id(UUID.randomUUID()).municipio(municipio).tipo(tipo).protocolo("PRO-2026-000001")
                .chaveHash(codificador.encode("ABCD2345")).titulo("t").descricao("segredo").assunto("Outros")
                .nome("Ana").documento("123").prazo(LocalDate.now().plusDays(3)).build();
        when(atendimentos.findById(x.getId())).thenReturn(Optional.of(x));
        when(atendimentos.travar(x.getId())).thenReturn(Optional.of(x));
        when(atendimentos.findByProtocolo(x.getProtocolo())).thenReturn(Optional.of(x));
        return x;
    }

    private static AtendimentoRequest pedido(Municipio m, Tipo tipo, boolean anonimo, String nome, String doc, String email) {
        return new AtendimentoRequest(m.getId(), tipo, "Outros", "Título", "Texto", anonimo, nome, doc, email, null);
    }

    private static AndamentoRequest acao(Acao acao, String texto) {
        return new AndamentoRequest(acao, texto, null, null, null);
    }

    @Test
    void outraPrefeituraNaoAbreNemMovimentaNemUsaSetorAlheio() {
        Atendimento deB = existente(b, Tipo.PROTOCOLO);
        Setor setorB = Setor.builder().id(UUID.randomUUID()).municipio(b).nome("Obras").build();
        when(setores.findById(setorB.getId())).thenReturn(Optional.of(setorB));
        logar(Usuario.Perfil.ADMIN, a);
        assertThrows(AccessDeniedException.class, () -> service.buscar(deB.getId()));
        assertThrows(AccessDeniedException.class, () -> service.movimentar(deB.getId(), acao(Acao.RESPONDER, "oi"), null));
        assertThrows(AccessDeniedException.class, () -> service.baixarComoPrefeitura(deB.getId(), UUID.randomUUID()));
        assertThrows(AccessDeniedException.class, () -> service.listar(b.getId(), null, null, null, null, null, 0));
        assertThrows(AccessDeniedException.class, () -> service.abrir(pedido(b, Tipo.OUVIDORIA, true, null, null, null), null));

        Atendimento deA = existente(a, Tipo.PROTOCOLO);
        assertThrows(AccessDeniedException.class, () -> service.movimentar(deA.getId(),
                new AndamentoRequest(Acao.ENCAMINHAR, null, setorB.getId(), null, null), null));
    }

    @Test
    void visitanteSoUsaACidadeDesteAmbiente() {
        assertThrows(AccessDeniedException.class, () -> service.abrir(pedido(b, Tipo.OUVIDORIA, true, null, null, null), null));
        String protocolo = existente(b, Tipo.PROTOCOLO).getProtocolo();
        assertThrows(NaoEncontradoException.class, () -> service.consultar(protocolo, "ABCD2345"));
    }

    @Test
    void anexoDeOutroPedidoNaoEBaixado() {
        Atendimento deA = existente(a, Tipo.PROTOCOLO);
        AtendimentoAnexo alheio = AtendimentoAnexo.builder().id(UUID.randomUUID())
                .atendimento(Atendimento.builder().id(UUID.randomUUID()).build()).build();
        when(anexos.findById(alheio.getId())).thenReturn(Optional.of(alheio));
        logar(Usuario.Perfil.ADMIN, a);
        assertThrows(NaoEncontradoException.class, () -> service.baixarComoPrefeitura(deA.getId(), alheio.getId()));
    }

    @Test
    void consultaSemCodigoMostraSoASituacao() {
        existente(a, Tipo.PROTOCOLO);
        AtendimentoResponse semCodigo = service.consultar("pro-2026-000001", null);
        assertTrue(semCodigo.isRestrito());
        assertNull(semCodigo.getDescricao());
        assertNull(semCodigo.getTitulo());

        AtendimentoResponse comCodigo = service.consultar("PRO-2026-000001", "abcd 2345");
        assertEquals("segredo", comCodigo.getDescricao());
        assertNull(comCodigo.getDocumento());
        assertThrows(ResponseStatusException.class, () -> service.consultar("PRO-2026-000001", "ERRADO22"));
        assertThrows(ResponseStatusException.class, () -> service.enviarMensagem("PRO-2026-000001", null, "oi", null));
    }

    @Test
    void anonimoNaoGuardaIdentidadeNemConta() {
        logar(Usuario.Perfil.CIDADAO, a);
        service.abrir(pedido(a, Tipo.OUVIDORIA, true, "Ana", "123", "ana@x.br"), null);
        ArgumentCaptor<Atendimento> salvo = ArgumentCaptor.forClass(Atendimento.class);
        verify(atendimentos).save(salvo.capture());
        Atendimento x = salvo.getValue();
        assertNull(x.getNome());
        assertNull(x.getDocumento());
        assertNull(x.getEmail());
        assertNull(x.getUsuario());
        ArgumentCaptor<AtendimentoAndamento> historico = ArgumentCaptor.forClass(AtendimentoAndamento.class);
        verify(andamentos).save(historico.capture());
        assertNull(historico.getValue().getUsuario());
    }

    @Test
    void identificacaoEPrazoPorTipo() {
        assertThrows(ResponseStatusException.class, () -> service.abrir(pedido(a, Tipo.ESIC, true, null, null, null), null));
        assertThrows(ResponseStatusException.class, () -> service.abrir(pedido(a, Tipo.ESIC, false, "Ana", null, "a@x.br"), null));
        assertThrows(ResponseStatusException.class, () -> service.abrir(pedido(a, Tipo.PROTOCOLO, false, "Ana", null, null), null));
        AtendimentoResponse esic = service.abrir(pedido(a, Tipo.ESIC, false, "Ana", "123", "a@x.br"), null);
        assertEquals(LocalDate.now().plusDays(20), esic.getPrazo());
        assertEquals(8, esic.getChave().length());
        assertEquals(LocalDate.now().plusDays(30), service.abrir(pedido(a, Tipo.OUVIDORIA, false, null, null, null), null).getPrazo());
    }

    @Test
    void prorrogaUmaVezEAntesDoVencimento() {
        Atendimento x = existente(a, Tipo.ESIC);
        logar(Usuario.Perfil.SERVIDOR, a);
        assertThrows(ResponseStatusException.class, () -> service.movimentar(x.getId(), acao(Acao.PRORROGAR, " "), null));
        service.movimentar(x.getId(), acao(Acao.PRORROGAR, "volume de dados"), null);
        assertEquals(LocalDate.now().plusDays(13), x.getPrazo());
        assertThrows(ConflitoException.class, () -> service.movimentar(x.getId(), acao(Acao.PRORROGAR, "de novo"), null));

        Atendimento vencido = existente(a, Tipo.ESIC);
        vencido.setPrazo(LocalDate.now().minusDays(1));
        assertThrows(ConflitoException.class, () -> service.movimentar(vencido.getId(), acao(Acao.PRORROGAR, "tarde"), null));
    }

    @Test
    void encerradoSoAceitaReaberturaOuNota() {
        Atendimento x = existente(a, Tipo.PROTOCOLO);
        logar(Usuario.Perfil.SERVIDOR, a);
        assertThrows(ResponseStatusException.class, () -> service.movimentar(x.getId(), acao(Acao.CONCLUIR, "feito"), null));
        service.movimentar(x.getId(), new AndamentoRequest(Acao.CONCLUIR, "feito", null, Resultado.ATENDIDO, null), null);
        assertEquals(Status.CONCLUIDO, x.getStatus());
        assertNotNull(x.getConcluidoEm());
        assertThrows(ConflitoException.class, () -> service.movimentar(x.getId(), acao(Acao.RESPONDER, "oi"), null));
        assertThrows(ConflitoException.class, () -> service.enviarMensagem(x.getProtocolo(), "ABCD2345", "oi", null));
        service.movimentar(x.getId(), acao(Acao.REABRIR, "faltou algo"), null);
        assertEquals(Status.EM_ANDAMENTO, x.getStatus());
        assertNull(x.getConcluidoEm());
        assertThrows(ResponseStatusException.class, () -> service.movimentar(x.getId(), acao(Acao.ABERTURA, "x"), null));
    }

    @Test
    void cidadaoNaoLeNotaInternaNemDespacho() {
        Atendimento x = existente(a, Tipo.PROTOCOLO);
        when(andamentos.findByAtendimentoIdOrderByCriadoEmAsc(x.getId())).thenReturn(List.of(
                AtendimentoAndamento.builder().id(UUID.randomUUID()).acao(Acao.NOTA_INTERNA).publico(false).comentario("sigilo").build(),
                AtendimentoAndamento.builder().id(UUID.randomUUID()).acao(Acao.ENCAMINHAR).publico(false).setorNome("Obras").comentario("sigilo").build()));
        var historico = service.consultar(x.getProtocolo(), "ABCD2345").getAndamentos();
        assertEquals(1, historico.size());
        assertEquals("Obras", historico.get(0).setorNome());
        assertNull(historico.get(0).comentario());
    }

    @Test
    void anexoAceitaSoPdfEImagemPeloConteudo() {
        assertEquals("application/pdf", AnexoService.detectarTipo("%PDF-1.7".getBytes()));
        assertThrows(ResponseStatusException.class, () -> AnexoService.detectarTipo("<html>".getBytes()));
    }
}
