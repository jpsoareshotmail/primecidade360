package br.com.primecidade360.dto;

import java.util.Map;

public record AtendimentoResumoResponse(long total, long pendentes, long vencidos, long vencendo, long concluidosNoMes,
                                        Map<String, Long> porStatus, Map<String, Long> porAssunto) {
}
