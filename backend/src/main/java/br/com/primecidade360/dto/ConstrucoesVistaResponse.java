package br.com.primecidade360.dto;

import br.com.primecidade360.repository.ConstrucaoMapeadaRepository.Celula;
import com.fasterxml.jackson.databind.JsonNode;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

/** Construções da parte visível do mapa: uma a uma quando cabem, ou somadas em quadrados de "passo" graus. */
public record ConstrucoesVistaResponse(long total, BigDecimal area, List<Construcao> construcoes, List<Celula> celulas, double passo) {

    public record Construcao(UUID id, BigDecimal area, BigDecimal confianca, Short apareceuEm, JsonNode contorno) {}
}
