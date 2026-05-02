package br.com.primecidade360.dto;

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
public class ValorIndicadorResponse {
    private UUID id;
    private BigDecimal valor;
    private LocalDate dataReferencia;
    private String observacao;
    private String bairroNome;
}
