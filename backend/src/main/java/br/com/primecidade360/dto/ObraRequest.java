package br.com.primecidade360.dto;

import br.com.primecidade360.entity.Obra;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Data
public class ObraRequest {
    @NotBlank
    private String titulo;
    private String descricao;
    private String categoria;
    @NotNull
    private UUID municipioId;
    private UUID bairroId;
    private BigDecimal valorContrato;
    private LocalDate dataInicio;
    private LocalDate dataPrevistaFim;
    private Obra.StatusObra status;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private String responsavel;
}
