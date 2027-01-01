package br.com.primecidade360.service;

import br.com.primecidade360.config.CidadeInstalada;
import br.com.primecidade360.dto.AvisoImovelResponse;
import br.com.primecidade360.dto.VistoriaRequest;
import br.com.primecidade360.entity.*;
import br.com.primecidade360.entity.MedicaoImovel.Situacao;
import br.com.primecidade360.repository.*;
import br.com.primecidade360.security.AcessoMunicipio;
import br.com.primecidade360.security.UsuarioAutenticado;
import org.junit.jupiter.api.*;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class MedicaoServiceTest {

    private final MedicaoImovelRepository medicoes = mock(MedicaoImovelRepository.class);
    private final MedicaoFotoRepository fotos = mock(MedicaoFotoRepository.class);
    private final ImovelRepository imoveis = mock(ImovelRepository.class);
    private final CidadaoRepository cidadaos = mock(CidadaoRepository.class);
    private final CidadaoService cidadao = mock(CidadaoService.class);
    private final EmailService email = mock(EmailService.class);
    private final CidadeInstalada cidade = mock(CidadeInstalada.class);
    private final MedicaoService service = new MedicaoService(medicoes, fotos, mock(MedicaoAndamentoRepository.class), imoveis, cidadaos,
            mock(UsuarioRepository.class), cidadao, email, new AcessoMunicipio(cidade));

    private final Municipio a = Municipio.builder().id(UUID.randomUUID()).nome("A").build();
    private final Municipe dona = Municipe.builder().id(UUID.randomUUID()).nome("Ana").cpf("529.982.247-25").build();
    private final Imovel imovel = Imovel.builder().id(UUID.randomUUID()).municipio(a).municipe(dona).inscricao("X-1")
            .areaConstruida(new BigDecimal("80.00")).areaTerrreno(new BigDecimal("250.00")).iptuAnual(new BigDecimal("500.00")).build();
    private final MedicaoImovel m = nova(a.getId());

    private MedicaoImovel nova(UUID municipio) {
        MedicaoImovel nova = MedicaoImovel.builder().id(UUID.randomUUID()).municipioId(municipio).imovel(imovel).codigo("M-1")
                .areaMedida(new BigDecimal("130.00")).fonte("teste").build();
        when(medicoes.paraAlterar(nova.getId())).thenReturn(Optional.of(nova));
        when(medicoes.findById(nova.getId())).thenReturn(Optional.of(nova));
        when(medicoes.comGrupo(nova.getId())).thenReturn(Optional.of(new MedicaoImovelRepository.ComGrupo(nova, "AREA_MAIOR")));
        return nova;
    }

    @BeforeEach
    void entrar() {
        when(cidade.eh(a.getId())).thenReturn(true);
        when(cidadao.meuRegistro()).thenReturn(Optional.of(dona));
        var u = new UsuarioAutenticado(Usuario.builder().id(UUID.randomUUID()).email("s@a.br").senhaHash("x")
                .perfil(Usuario.Perfil.ADMIN).municipio(a).build());
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(u, null, u.getAuthorities()));
    }

    @AfterEach
    void sair() {
        SecurityContextHolder.clearContext();
    }

    private static VistoriaRequest vistoria(String area) {
        VistoriaRequest v = new VistoriaRequest();
        v.setAreaConstruida(new BigDecimal(area));
        v.setPavimentos(1);
        v.setObservacao("Ampliação nos fundos");
        return v;
    }

    private void avisada() {
        service.vistoriar(m.getId(), vistoria("125.50"), List.of());
        service.notificar(m.getId(), 30);
    }

    @Test
    void imagemSozinhaNaoMudaOCadastro() {
        assertThrows(ConflitoException.class, () -> service.aplicar(m.getId(), null));
        assertThrows(ConflitoException.class, () -> service.notificar(m.getId(), 30));
        service.vistoriar(m.getId(), vistoria("125.50"), List.of());
        assertThrows(ConflitoException.class, () -> service.aplicar(m.getId(), null));
        assertEquals(new BigDecimal("80.00"), imovel.getAreaConstruida());
    }

    @Test
    void cadastroSoMudaDepoisDoPrazoENaoMexeNoValor() {
        avisada();
        assertThrows(ConflitoException.class, () -> service.aplicar(m.getId(), null));
        m.setPrazo(LocalDate.now());
        assertThrows(ConflitoException.class, () -> service.aplicar(m.getId(), null), "o último dia ainda é do proprietário");
        m.setPrazo(LocalDate.now().minusDays(1));
        service.aplicar(m.getId(), null);
        assertEquals(new BigDecimal("125.50"), imovel.getAreaConstruida());
        assertEquals(new BigDecimal("250.00"), imovel.getAreaTerrreno(), "terreno não medido fica como estava");
        assertEquals(new BigDecimal("80.00"), m.getConstruidaAnterior());
        assertEquals(new BigDecimal("500.00"), imovel.getIptuAnual());
        assertThrows(ConflitoException.class, () -> service.aplicar(m.getId(), null));
        assertThrows(ConflitoException.class, () -> service.descartar(m.getId(), "x"));
    }

    @Test
    void concordanciaDispensaOPrazo() {
        avisada();
        service.aceitar(m.getId());
        assertThrows(ConflitoException.class, () -> service.contestar(m.getId(), "mudei de ideia"));
        service.aplicar(m.getId(), null);
        assertEquals(Situacao.APLICADA, m.getSituacao());
    }

    @Test
    void contestacaoExigeResposta() {
        avisada();
        assertThrows(ResponseStatusException.class, () -> service.contestar(m.getId(), "  "));
        service.contestar(m.getId(), "É área descoberta");
        assertThrows(ResponseStatusException.class, () -> service.aplicar(m.getId(), ""));
        assertEquals(new BigDecimal("80.00"), imovel.getAreaConstruida());
        service.aplicar(m.getId(), "A cobertura é permanente");
        assertEquals(new BigDecimal("125.50"), imovel.getAreaConstruida());
    }

    @Test
    void novaVistoriaPedeNovoAvisoEEscondeOsNumerosAteLa() {
        avisada();
        service.contestar(m.getId(), "Medida errada");
        service.vistoriar(m.getId(), vistoria("110"), List.of());
        when(medicoes.findByImovelMunicipeIdAndNotificadaEmIsNotNullOrderByNotificadaEmDesc(dona.getId())).thenReturn(List.of(m));
        AvisoImovelResponse aviso = service.meusAvisos().get(0);
        assertNull(aviso.construidaApurada());
        assertFalse(aviso.podeResponder());
        assertThrows(ConflitoException.class, () -> service.aplicar(m.getId(), "x"));
        service.notificar(m.getId(), 15);
        assertNull(m.getContestacao());
        assertTrue(service.meusAvisos().get(0).podeResponder());
    }

    @Test
    void depoisDoPrazoNaoContesta() {
        avisada();
        m.setPrazo(LocalDate.now().minusDays(1));
        assertThrows(ConflitoException.class, () -> service.contestar(m.getId(), "x"));
        assertThrows(ConflitoException.class, () -> service.aceitar(m.getId()));
    }

    @Test
    void cidadaoNaoAlcancaImovelDeOutraPessoaNemMedicaoSemAviso() {
        assertThrows(NaoEncontradoException.class, () -> service.contestar(m.getId(), "x"), "ainda não avisado");
        avisada();
        when(cidadao.meuRegistro()).thenReturn(Optional.of(Municipe.builder().id(UUID.randomUUID()).build()));
        assertThrows(NaoEncontradoException.class, () -> service.contestar(m.getId(), "x"));
        assertThrows(NaoEncontradoException.class, () -> service.aceitar(m.getId()));
        assertThrows(NaoEncontradoException.class, () -> service.minhaFoto(m.getId(), UUID.randomUUID()));
        assertEquals(Situacao.NOTIFICADA, m.getSituacao());
    }

    @Test
    void outraPrefeituraNaoVeNemAltera() {
        MedicaoImovel outra = nova(UUID.randomUUID());
        assertThrows(AccessDeniedException.class, () -> service.ver(outra.getId()));
        assertThrows(AccessDeniedException.class, () -> service.foto(outra.getId(), UUID.randomUUID()));
        assertThrows(AccessDeniedException.class, () -> service.vistoriar(outra.getId(), vistoria("1"), List.of()));
        assertThrows(AccessDeniedException.class, () -> service.descartar(outra.getId(), "x"));
    }

    @Test
    void semCadastroPrecisaDeInscricaoLivre() {
        m.setImovel(null);
        service.vistoriar(m.getId(), vistoria("60"), List.of());
        assertThrows(ConflitoException.class, () -> service.notificar(m.getId(), 30));
        assertThrows(NaoEncontradoException.class, () -> service.vincular(m.getId(), "nao-existe"));
        when(imoveis.findByInscricao("X-1")).thenReturn(Optional.of(imovel));
        when(medicoes.existsByImovelIdAndSituacaoNotIn(eq(imovel.getId()), any())).thenReturn(true, false);
        assertThrows(ConflitoException.class, () -> service.vincular(m.getId(), "x-1"));
        service.vincular(m.getId(), " x-1 ");
        assertSame(imovel, m.getImovel());
        service.notificar(m.getId(), 30);
    }

    @Test
    void emailSoVaiParaContaConfirmada() {
        avisada();
        verifyNoInteractions(email);
    }

    @Test
    void arquivoQueNaoEImagemERecusado() {
        var falso = new MockMultipartFile("fotos", "foto.jpg", "image/jpeg", "<html>".getBytes());
        assertThrows(ResponseStatusException.class, () -> service.vistoriar(m.getId(), vistoria("1"), List.of(falso)));
        assertEquals(Situacao.PENDENTE, m.getSituacao());
        when(fotos.idsDaMedicao(m.getId())).thenReturn(Collections.nCopies(10, UUID.randomUUID()));
        assertThrows(ConflitoException.class, () -> service.vistoriar(m.getId(), vistoria("1"), List.of(falso)));
    }
}
