package br.com.primecidade360.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class VistoriaRequest {

    @NotNull(message = "Informe a área construída")
    @DecimalMin(value = "0", message = "A área não pode ser negativa")
    @DecimalMax(value = "9999999", message = "Área construída muito grande")
    private BigDecimal areaConstruida;

    @DecimalMin(value = "1", message = "A área do terreno deve ser maior que zero")
    @DecimalMax(value = "99999999", message = "Área do terreno muito grande")
    private BigDecimal areaTerreno;

    @NotNull(message = "Informe os pavimentos")
    @Min(value = 0, message = "Pavimentos inválidos")
    @Max(value = 60, message = "Pavimentos inválidos")
    private Integer pavimentos;

    @NotBlank(message = "Descreva o que foi encontrado")
    @Size(max = 2000, message = "Use até 2.000 letras na descrição")
    private String observacao;
}
