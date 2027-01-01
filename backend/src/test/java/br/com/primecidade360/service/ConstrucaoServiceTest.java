package br.com.primecidade360.service;

import br.com.primecidade360.dto.FiltroConstrucoes;
import br.com.primecidade360.entity.Municipio;
import br.com.primecidade360.repository.ConstrucaoMapeadaRepository;
import br.com.primecidade360.repository.MunicipioRepository;
import br.com.primecidade360.security.AcessoMunicipio;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static br.com.primecidade360.dto.FiltroConstrucoes.NENHUM;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class ConstrucaoServiceTest {

    private final ConstrucaoMapeadaRepository repo = mock(ConstrucaoMapeadaRepository.class);
    private final MunicipioRepository municipios = mock(MunicipioRepository.class);
    private final AcessoMunicipio acesso = mock(AcessoMunicipio.class);
    private final ConstrucaoMapeadaRepository.Soma soma = mock(ConstrucaoMapeadaRepository.Soma.class);
    private final ConstrucaoService service = new ConstrucaoService(repo, municipios, acesso);
    private final UUID cidade = UUID.randomUUID();

    @BeforeEach
    void preparar() {
        when(acesso.meuMunicipio()).thenReturn(cidade);
        when(repo.somar(eq(cidade), anyDouble(), anyDouble(), anyDouble(), anyDouble(), any())).thenReturn(soma);
    }

    @Test
    void mostraUmaAUmaQuandoCabem() {
        when(soma.getTotal()).thenReturn((long) ConstrucaoService.LIMITE);
        service.vista(-23.4, -46.7, -23.3, -46.6, NENHUM);
        verify(repo).naVista(cidade, -23.4, -46.7, -23.3, -46.6, NENHUM);
        verify(repo, never()).agrupar(any(), anyDouble(), anyDouble(), anyDouble(), anyDouble(), anyDouble(), any());
    }

    @Test
    void somaPorQuadradoQuandoSaoMuitas() {
        when(soma.getTotal()).thenReturn(ConstrucaoService.LIMITE + 1L);
        when(repo.agrupar(any(), anyDouble(), anyDouble(), anyDouble(), anyDouble(), anyDouble(), any())).thenReturn(List.of());
        var r = service.vista(-23.5, -46.75, -23.25, -46.5, NENHUM);
        verify(repo, never()).naVista(any(), anyDouble(), anyDouble(), anyDouble(), anyDouble(), any());
        assertEquals(0.0078125, r.passo());
    }

    @Test
    void centroVemDoCadastroOuDoTrechoMaisConstruido() {
        var resumo = mock(ConstrucaoMapeadaRepository.Resumo.class);
        when(repo.resumo(cidade)).thenReturn(resumo);
        assertTrue(service.resumo().centro().isEmpty(), "cidade sem carga nem coordenada");
        when(resumo.getTotal()).thenReturn(9L);
        var cheia = mock(ConstrucaoMapeadaRepository.Celula.class);
        when(cheia.getTotal()).thenReturn(8L);
        when(cheia.getLatitude()).thenReturn(-23.0);
        when(cheia.getLongitude()).thenReturn(-46.0);
        when(repo.agrupar(any(), anyDouble(), anyDouble(), anyDouble(), anyDouble(), anyDouble(), any()))
                .thenReturn(List.of(mock(ConstrucaoMapeadaRepository.Celula.class), cheia));
        assertEquals(List.of(-22.99609375, -45.99609375), service.resumo().centro());
        when(municipios.findById(cidade)).thenReturn(Optional.of(Municipio.builder()
                .latitude(new BigDecimal("-23.3186")).longitude(new BigDecimal("-46.5867")).build()));
        assertEquals(List.of(-23.3186, -46.5867), service.resumo().centro());
    }

    @Test
    void mapaAbertoNaoUsaAContaLogada() {
        UUID outra = UUID.randomUUID();
        when(municipios.findByCodigoIbge("3528502")).thenReturn(Optional.of(Municipio.builder().id(outra).build()));
        when(repo.somar(eq(outra), anyDouble(), anyDouble(), anyDouble(), anyDouble(), any())).thenReturn(soma);
        service.vistaPublica("3528502", -23.4, -46.7, -23.3, -46.6, NENHUM);
        verify(repo).naVista(outra, -23.4, -46.7, -23.3, -46.6, NENHUM);
        verifyNoInteractions(acesso);
        assertThrows(NaoEncontradoException.class, () -> service.resumoPublico("0000000"));
    }

    @Test
    void recusaAreaInvalida() {
        assertThrows(ResponseStatusException.class, () -> service.vista(1, 1, 0, 2, NENHUM));
        assertThrows(ResponseStatusException.class, () -> service.vista(Double.NaN, 1, 2, 2, NENHUM));
        verifyNoInteractions(repo);
    }

    @Test
    void filtroValeParaOTotalEParaOsQuadrados() {
        var grandes = new FiltroConstrucoes(1000.0, null, 0.75, 2020);
        when(soma.getTotal()).thenReturn(ConstrucaoService.LIMITE + 1L);
        service.vista(-23.5, -46.75, -23.25, -46.5, grandes);
        verify(repo).somar(cidade, -23.5, -46.75, -23.25, -46.5, grandes);
        verify(repo).agrupar(cidade, -23.5, -46.75, -23.25, -46.5, 0.0078125, grandes);
        assertEquals(new FiltroConstrucoes(0.0, 1e9, 0.0, 0), NENHUM);
    }
}
