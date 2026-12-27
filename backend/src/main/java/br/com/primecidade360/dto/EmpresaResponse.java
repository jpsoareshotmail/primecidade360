package br.com.primecidade360.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class EmpresaResponse {

    private UUID id;
    private UUID municipioId;
    private UUID municipeId;
    private String municipeNome;

    private String cnpj;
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
    private LocalDateTime criadoEm;
}
