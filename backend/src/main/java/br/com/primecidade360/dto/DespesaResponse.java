package br.com.primecidade360.dto;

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
public class DespesaResponse {
    private UUID id;
    private String descricao;
    private String categoria;
    private BigDecimal valor;
    private LocalDate dataDespesa;
    private String credor;
    private String numeroEmpenho;
    private String fonteRecurso;
    private LocalDateTime criadoEm;
}
