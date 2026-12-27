package br.com.primecidade360.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.util.UUID;

@Data
public class ImovelRequest {

    private UUID municipioId;
    private UUID municipeId;
    private UUID empresaId;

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
}
