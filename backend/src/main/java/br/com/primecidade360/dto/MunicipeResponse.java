package br.com.primecidade360.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class MunicipeResponse {

    private UUID id;
    private UUID municipioId;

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

    private boolean ativo;
    private LocalDateTime criadoEm;
    private LocalDateTime atualizadoEm;
}
