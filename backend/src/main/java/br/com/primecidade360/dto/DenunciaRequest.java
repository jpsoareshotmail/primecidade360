package br.com.primecidade360.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.util.UUID;

@Data
public class DenunciaRequest {
    @NotBlank(message = "Título é obrigatório")
    private String titulo;

    @NotBlank(message = "Descrição é obrigatória")
    private String descricao;

    private String categoria;

    @NotNull(message = "Município é obrigatório")
    private UUID municipioId;

    private UUID bairroId;

    private BigDecimal latitude;
    private BigDecimal longitude;

    private String nomeCidadao;
    private String emailCidadao;
    private String fotoUrl;
}
