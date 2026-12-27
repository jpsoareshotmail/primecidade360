package br.com.primecidade360.dto;

import lombok.Data;

import java.util.UUID;

@Data
public class RegistroModuloRequest {
    private UUID municipioId;
    private String modulo;
    private String funcionalidade;
    private String titulo;
    private String status;
    private String dados;
}
