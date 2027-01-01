package br.com.primecidade360.dto;

import java.util.List;
import java.util.Map;

/** limites: sul, oeste, norte, leste; vazio quando não há medições. */
public record MedicaoResumoResponse(Map<String, Long> totais, List<Double> limites) {
}
