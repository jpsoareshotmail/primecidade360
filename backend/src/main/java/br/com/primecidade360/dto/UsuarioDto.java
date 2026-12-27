package br.com.primecidade360.dto;

import lombok.Builder;
import lombok.Data;

import java.util.UUID;

@Data
@Builder
public class UsuarioDto {
    private UUID id;
    private String nome;
    private String email;
    private String perfil;
    private Boolean ativo;
    private String criadoEm;
}
