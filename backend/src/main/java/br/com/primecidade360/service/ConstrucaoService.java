package br.com.primecidade360.service;

import br.com.primecidade360.dto.CidadeMapeadaResponse;
import br.com.primecidade360.dto.ConstrucoesResumoResponse;
import br.com.primecidade360.dto.ConstrucoesVistaResponse;
import br.com.primecidade360.dto.FiltroConstrucoes;
import br.com.primecidade360.entity.Municipio;
import br.com.primecidade360.repository.ConstrucaoMapeadaRepository;
import br.com.primecidade360.repository.MunicipioRepository;
import br.com.primecidade360.security.AcessoMunicipio;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Comparator;
import java.util.List;
import java.util.UUID;

/** Todas as construções vistas por satélite na cidade. */
@Service
@RequiredArgsConstructor
public class ConstrucaoService {

    /** Acima disso o celular fica lento: vão os totais por quadrado. */
    static final int LIMITE = 5000;

    private final ConstrucaoMapeadaRepository construcoes;
    private final MunicipioRepository municipios;
    private final AcessoMunicipio acesso;

    @Transactional(readOnly = true)
    public ConstrucoesResumoResponse resumo() {
        return resumir(acesso.meuMunicipio());
    }

    // ── Aberto, sem login: os contornos já são públicos ─────────

    @Transactional(readOnly = true)
    public List<CidadeMapeadaResponse> cidades() {
        return construcoes.cidades().stream().map(m -> new CidadeMapeadaResponse(m.getCodigoIbge(), m.getNome(), m.getEstado())).toList();
    }

    @Transactional(readOnly = true)
    public ConstrucoesResumoResponse resumoPublico(String ibge) {
        return resumir(porIbge(ibge));
    }

    @Transactional(readOnly = true)
    public ConstrucoesVistaResponse vistaPublica(String ibge, double sul, double oeste, double norte, double leste, FiltroConstrucoes filtro) {
        return ver(porIbge(ibge), sul, oeste, norte, leste, filtro);
    }

    // ── Apoio ───────────────────────────────────────────────────

    private UUID porIbge(String ibge) {
        return municipios.findByCodigoIbge(ibge).map(Municipio::getId)
                .orElseThrow(() -> new NaoEncontradoException("Cidade não encontrada no mapa"));
    }

    private ConstrucoesResumoResponse resumir(UUID cidade) {
        var r = construcoes.resumo(cidade);
        List<Double> limites = r.getTotal() == 0 ? List.of() : List.of(r.getSul(), r.getOeste(), r.getNorte(), r.getLeste());
        return new ConstrucoesResumoResponse(r.getTotal(), r.getArea(), r.getConfiaveis(), r.getNovas(), limites, centro(cidade, limites));
    }

    /** O do cadastro da cidade; sem ele, o quadrado com mais construções. */
    private List<Double> centro(UUID cidade, List<Double> limites) {
        Municipio m = municipios.findById(cidade).orElse(null);
        if (m != null && m.getLatitude() != null && m.getLongitude() != null) {
            return List.of(m.getLatitude().doubleValue(), m.getLongitude().doubleValue());
        }
        if (limites.isEmpty()) return List.of();
        double passo = Math.pow(2, -7);
        return construcoes.agrupar(cidade, limites.get(0), limites.get(1), limites.get(2), limites.get(3), passo, FiltroConstrucoes.NENHUM).stream()
                .max(Comparator.comparingLong(ConstrucaoMapeadaRepository.Celula::getTotal))
                .map(c -> List.of(c.getLatitude() + passo / 2, c.getLongitude() + passo / 2)).orElse(List.of());
    }

    @Transactional(readOnly = true)
    public ConstrucoesVistaResponse vista(double sul, double oeste, double norte, double leste, FiltroConstrucoes filtro) {
        return ver(acesso.meuMunicipio(), sul, oeste, norte, leste, filtro);
    }

    private ConstrucoesVistaResponse ver(UUID cidade, double sul, double oeste, double norte, double leste, FiltroConstrucoes filtro) {
        double lado = Math.max(norte - sul, leste - oeste);
        if (!(norte > sul && leste > oeste && lado <= 360)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Área do mapa inválida");
        }
        var soma = construcoes.somar(cidade, sul, oeste, norte, leste, filtro);
        if (soma.getTotal() <= LIMITE) {
            return new ConstrucoesVistaResponse(soma.getTotal(), soma.getArea(), construcoes.naVista(cidade, sul, oeste, norte, leste, filtro).stream()
                    .map(c -> new ConstrucoesVistaResponse.Construcao(c.getId(), c.getArea(), c.getConfianca(), c.getApareceuEm(), c.getContorno())).toList(), List.of(), 0);
        }
        // Potência de 2: os quadrados não mudam de lugar quando o mapa é arrastado
        double passo = Math.pow(2, Math.floor(Math.log(lado / 32) / Math.log(2)));
        return new ConstrucoesVistaResponse(soma.getTotal(), soma.getArea(), List.of(),
                construcoes.agrupar(cidade, sul, oeste, norte, leste, passo, filtro), passo);
    }
}
