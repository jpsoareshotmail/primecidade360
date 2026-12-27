package br.com.primecidade360.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class ImovelResponse {

    private UUID id;
    private UUID municipioId;
    private UUID municipeId;
    private String municipeNome;
    private String municipeCpf;
    private UUID empresaId;
    private String empresaRazaoSocial;
    private String empresaCnpj;

    private String inscricao;
    private String tipo;
    private String logradouro;
    private String numero;
    private String complemento;
    private String bairro;
    private BigDecimal areaTerrreno;
    private BigDecimal areaConstruida;
    private BigDecimal valorVenal;
    private BigDecimal aliquotaIptu;
    private BigDecimal iptuAnual;
    private BigDecimal taxaIluminacao;
    private String situacao;
    private LocalDateTime criadoEm;
}
