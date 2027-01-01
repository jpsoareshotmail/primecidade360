package br.com.primecidade360.dto;

import java.math.BigDecimal;
import java.util.List;

/** limites: sul, oeste, norte, leste. centro: latitude, longitude. Vazios quando a cidade não foi carregada. */
public record ConstrucoesResumoResponse(long total, BigDecimal area, long confiaveis, long novas, List<Double> limites, List<Double> centro) {
}
