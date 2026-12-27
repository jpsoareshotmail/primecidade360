package br.com.primecidade360.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Data
public class EmpresaRequest {

    private UUID municipioId;
    private UUID municipeId;

    private String cnpj;

    @NotBlank(message = "Razão social é obrigatória")
    private String razaoSocial;

    private String nomeFantasia;
    private String atividade;
    private String cnae;
    private String endereco;
    private String bairro;
    private String regimeTributario;
    private BigDecimal issFixoMensal;
    private String situacao;
    private LocalDate dataAbertura;
}
