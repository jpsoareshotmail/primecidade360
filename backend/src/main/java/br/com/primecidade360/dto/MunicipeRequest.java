package br.com.primecidade360.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Data
public class MunicipeRequest {

    private UUID municipioId;

    @NotBlank(message = "Nome é obrigatório")
    private String nome;

    private String cpf;
    private LocalDate dataNascimento;
    private String sexo;
    private String estadoCivil;
    private String naturalidade;
    private String nacionalidade;

    private String telefone;
    private String celular;
    private String email;

    private String cep;
    private String logradouro;
    private String numero;
    private String complemento;
    private String bairro;
    private String cidade;
    private String uf;

    private String rg;
    private String rgOrgaoEmissor;
    private LocalDate rgDataEmissao;
    private String tituloEleitor;
    private String zonaEleitoral;
    private String secaoEleitoral;
    private String pisPasep;

    private String nis;
    private String cns;
    private String deficiencia;
    private String escolaridade;
    private BigDecimal rendaFamiliar;
    private String situacaoOcupacional;
    private String observacoes;

    private Boolean ativo = true;
}
