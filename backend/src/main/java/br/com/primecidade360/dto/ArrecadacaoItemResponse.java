package br.com.primecidade360.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
public class ArrecadacaoItemResponse {
    private UUID id;
    private String origem;            // "PF" | "PJ"
    private String nomeProprietario;
    private String documento;
    private String email;
    private String tipo;
    private String descricao;
    private LocalDate competencia;
    private LocalDate vencimento;
    private BigDecimal valor;
    private String status;
    private LocalDate dataPagamento;
    private BigDecimal valorPago;
}
