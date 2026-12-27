package br.com.primecidade360.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Data
public class ReceitaRequest {

    @NotNull
    private UUID municipioId;

    @NotBlank
    private String descricao;

    private String categoria;

    @NotNull
    private BigDecimal valor;

    @NotNull
    private LocalDate dataReceita;

    private String fonte;
}
