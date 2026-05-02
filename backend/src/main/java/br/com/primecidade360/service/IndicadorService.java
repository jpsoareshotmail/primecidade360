package br.com.primecidade360.service;

import br.com.primecidade360.dto.IndicadorCategoriaResponse;
import br.com.primecidade360.dto.IndicadorResponse;
import br.com.primecidade360.dto.ValorIndicadorResponse;
import br.com.primecidade360.entity.CategoriaIndicador;
import br.com.primecidade360.entity.Indicador;
import br.com.primecidade360.entity.ValorIndicador;
import br.com.primecidade360.repository.CategoriaIndicadorRepository;
import br.com.primecidade360.repository.IndicadorRepository;
import br.com.primecidade360.repository.ValorIndicadorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class IndicadorService {

    private final IndicadorRepository indicadorRepository;
    private final CategoriaIndicadorRepository categoriaIndicadorRepository;
    private final ValorIndicadorRepository valorIndicadorRepository;

    public List<IndicadorResponse> findAll() {
        return indicadorRepository.findAllWithCategoria().stream()
                .map(this::toIndicadorResponse)
                .collect(Collectors.toList());
    }

    public List<IndicadorCategoriaResponse> findAllGroupedByCategoria() {
        List<CategoriaIndicador> categorias = categoriaIndicadorRepository.findAllByOrderByOrdem();
        List<IndicadorCategoriaResponse> result = new ArrayList<>();

        for (CategoriaIndicador categoria : categorias) {
            List<Indicador> indicadores = indicadorRepository.findByCategoriaIdOrderByNome(categoria.getId());
            List<IndicadorResponse> indicadoresResponse = indicadores.stream()
                    .map(this::toIndicadorResponse)
                    .collect(Collectors.toList());

            long acimaMeta = indicadoresResponse.stream().filter(IndicadorResponse::isAcimaMetа).count();

            result.add(IndicadorCategoriaResponse.builder()
                    .categoriaId(categoria.getId())
                    .categoriaNome(categoria.getNome())
                    .categoriaIcone(categoria.getIcone())
                    .categoriaCor(categoria.getCor())
                    .indicadores(indicadoresResponse)
                    .totalIndicadores(indicadoresResponse.size())
                    .indicadoresAcimaMetа(acimaMeta)
                    .build());
        }

        return result;
    }

    public List<ValorIndicadorResponse> findHistorico(UUID indicadorId, int meses) {
        LocalDate dataInicio = LocalDate.now().minusMonths(meses);
        return valorIndicadorRepository.findHistoricoByIndicador(indicadorId, dataInicio).stream()
                .map(v -> ValorIndicadorResponse.builder()
                        .id(v.getId())
                        .valor(v.getValor())
                        .dataReferencia(v.getDataReferencia())
                        .observacao(v.getObservacao())
                        .bairroNome(v.getBairro() != null ? v.getBairro().getNome() : null)
                        .build())
                .collect(Collectors.toList());
    }

    private IndicadorResponse toIndicadorResponse(Indicador ind) {
        List<ValorIndicador> ultimosDois = valorIndicadorRepository.findDoisUltimosValoresByIndicador(ind.getId());

        BigDecimal ultimoValor = null;
        LocalDate ultimaData = null;
        BigDecimal variacao = null;
        boolean acimaMeta = false;

        if (!ultimosDois.isEmpty()) {
            ValorIndicador ultimo = ultimosDois.get(0);
            ultimoValor = ultimo.getValor();
            ultimaData = ultimo.getDataReferencia();

            if (ultimosDois.size() >= 2) {
                BigDecimal penultimo = ultimosDois.get(1).getValor();
                if (penultimo.compareTo(BigDecimal.ZERO) != 0) {
                    variacao = ultimoValor.subtract(penultimo)
                            .divide(penultimo, 4, RoundingMode.HALF_UP)
                            .multiply(BigDecimal.valueOf(100))
                            .setScale(2, RoundingMode.HALF_UP);
                }
            }

            if (ind.getMetaValor() != null) {
                acimaMeta = ultimoValor.compareTo(ind.getMetaValor()) >= 0;
            }
        }

        return IndicadorResponse.builder()
                .id(ind.getId())
                .nome(ind.getNome())
                .descricao(ind.getDescricao())
                .unidadeMedida(ind.getUnidadeMedida())
                .metaValor(ind.getMetaValor())
                .metaAno(ind.getMetaAno())
                .fonte(ind.getFonte())
                .periodicidade(ind.getPeriodicidade())
                .categoriaNome(ind.getCategoria().getNome())
                .categoriaIcone(ind.getCategoria().getIcone())
                .categoriaCor(ind.getCategoria().getCor())
                .ultimoValor(ultimoValor)
                .ultimaDataReferencia(ultimaData)
                .variacaoPercentual(variacao)
                .acimaMetа(acimaMeta)
                .build();
    }
}
