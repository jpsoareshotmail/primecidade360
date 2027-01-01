package br.com.primecidade360.dto;

import com.fasterxml.jackson.databind.JsonNode;

import java.util.UUID;

public record MedicaoMapaResponse(UUID id, String codigo, String grupo, JsonNode lote, JsonNode construcoes) {
}
