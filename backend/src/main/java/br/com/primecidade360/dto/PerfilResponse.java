package br.com.primecidade360.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.util.UUID;

@Data
@Builder
public class PerfilResponse {
    private UUID usuarioId;
    private String nome;
    private String email;
    private String perfil;

    private UUID municipioId;
    private String municipioNome;
    private String municipioEstado;
    private String municipioCnpj;
    private String municipioCodigoIbge;
    private Integer municipioPopulacao;
    private BigDecimal municipioAreaKm2;
    private String municipioBrasaoUrl;
}
