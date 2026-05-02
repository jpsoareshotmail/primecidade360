package br.com.primecidade360.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class IndicadorCategoriaResponse {
    private UUID categoriaId;
    private String categoriaNome;
    private String categoriaIcone;
    private String categoriaCor;
    private List<IndicadorResponse> indicadores;
    private int totalIndicadores;
    private long indicadoresAcimaMetа;
}
