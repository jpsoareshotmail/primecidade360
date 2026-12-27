package br.com.primecidade360.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class ImpostoPagamentoRequest {

    @NotNull(message = "Data de pagamento é obrigatória")
    private LocalDate dataPagamento;

    @NotNull(message = "Valor pago é obrigatório")
    @Positive(message = "Valor pago deve ser positivo")
    private BigDecimal valorPago;

    private String observacao;
}
