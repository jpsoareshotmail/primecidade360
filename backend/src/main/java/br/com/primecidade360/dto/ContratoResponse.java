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
public class ContratoResponse {
    private UUID id;
    private String numero;
    private String objeto;
    private String fornecedorNome;
    private String fornecedorCnpj;
    private BigDecimal valor;
    private LocalDate dataAssinatura;
    private LocalDate dataInicio;
    private LocalDate dataFim;
    private String modalidade;
    private String status;
    private String linkDocumento;
    private LocalDateTime criadoEm;
}
