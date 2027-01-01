package br.com.primecidade360.dto;

import br.com.primecidade360.entity.MedicaoImovel.Situacao;

import java.math.BigDecimal;
import java.util.UUID;

public record MedicaoItemResponse(UUID id, String codigo, String grupo, Situacao situacao, String inscricao, String endereco,
                                  String proprietario, BigDecimal areaCadastrada, BigDecimal areaMedida,
                                  double latitude, double longitude) {
}
