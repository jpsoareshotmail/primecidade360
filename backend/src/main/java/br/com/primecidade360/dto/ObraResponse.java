package br.com.primecidade360.dto;

import br.com.primecidade360.entity.Obra;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ObraResponse {
    private UUID id;
    private String titulo;
    private String descricao;
    private String categoria;
    private BigDecimal valorContrato;
    private BigDecimal valorExecutado;
    private BigDecimal percentualExecucao;
    private LocalDate dataInicio;
    private LocalDate dataPrevistaFim;
    private LocalDate dataConclusao;
    private Obra.StatusObra status;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private String responsavel;
    private String bairroNome;
    private UUID bairroId;
    private LocalDateTime criadoEm;
}
