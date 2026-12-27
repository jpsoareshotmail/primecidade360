package br.com.primecidade360.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificacaoResponse {
    private String id;
    private String tipo;       // ALERTA, DENUNCIA, CONTRATO, SAUDE, DEFESA_CIVIL
    private String nivel;      // INFO, AVISO, CRITICO
    private String titulo;
    private String descricao;
    private String modulo;
    private String moduloLabel;
    private LocalDateTime criadoEm;
}
