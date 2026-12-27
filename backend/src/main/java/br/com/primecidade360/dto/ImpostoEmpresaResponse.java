package br.com.primecidade360.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class ImpostoEmpresaResponse {

    private UUID id;
    private UUID empresaId;
    private UUID municipioId;

    private String tipo;
    private String descricao;
    private LocalDate competencia;
    private LocalDate vencimento;
    private BigDecimal valor;
    private String status;
    private LocalDate dataPagamento;
    private BigDecimal valorPago;
    private String observacao;
    private LocalDateTime criadoEm;
}
