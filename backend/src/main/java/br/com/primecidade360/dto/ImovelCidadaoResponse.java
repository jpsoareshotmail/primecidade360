package br.com.primecidade360.dto;

import java.math.BigDecimal;

public record ImovelCidadaoResponse(String inscricao, String tipo, String endereco, String bairro, BigDecimal areaConstruida,
                                    BigDecimal valorVenal, BigDecimal iptuAnual, String situacao) {
}
