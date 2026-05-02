package br.com.primecidade360.dto;

import br.com.primecidade360.entity.Indicador;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class IndicadorResponse {
    private UUID id;
    private String nome;
    private String descricao;
    private String unidadeMedida;
    private BigDecimal metaValor;
    private Short metaAno;
    private String fonte;
    private Indicador.Periodicidade periodicidade;
    private String categoriaNome;
    private String categoriaIcone;
    private String categoriaCor;
    private BigDecimal ultimoValor;
    private LocalDate ultimaDataReferencia;
    private BigDecimal variacaoPercentual;
    private boolean acimaMetа;
}
