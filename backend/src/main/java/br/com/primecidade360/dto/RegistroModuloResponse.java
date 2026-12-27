package br.com.primecidade360.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class RegistroModuloResponse {
    private UUID id;
    private UUID municipioId;
    private String modulo;
    private String funcionalidade;
    private String titulo;
    private String status;
    private String dados;
    private LocalDateTime criadoEm;
    private LocalDateTime atualizadoEm;
}
