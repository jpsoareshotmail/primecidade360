package br.com.primecidade360.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Data
public class ImpostoEmpresaRequest {

    @NotNull(message = "Empresa é obrigatória")
    private UUID empresaId;

    private UUID municipioId;

    @NotBlank(message = "Tipo é obrigatório")
    private String tipo;

    private String descricao;

    @NotNull(message = "Competência é obrigatória")
    private LocalDate competencia;

    @NotNull(message = "Vencimento é obrigatório")
    private LocalDate vencimento;

    @NotNull(message = "Valor é obrigatório")
    @Positive(message = "Valor deve ser positivo")
    private BigDecimal valor;

    private String observacao;
}
