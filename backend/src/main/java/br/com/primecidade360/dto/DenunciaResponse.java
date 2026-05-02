package br.com.primecidade360.dto;

import br.com.primecidade360.entity.Denuncia;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DenunciaResponse {
    private UUID id;
    private String protocolo;
    private String titulo;
    private String descricao;
    private String categoria;
    private Denuncia.StatusDenuncia status;
    private Denuncia.PrioridadeDenuncia prioridade;
    private String fotoUrl;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private String nomeCidadao;
    private String emailCidadao;
    private String bairroNome;
    private UUID bairroId;
    private LocalDateTime criadoEm;
    private LocalDateTime atualizadoEm;
    private List<AtualizacaoDenunciaResponse> atualizacoes;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AtualizacaoDenunciaResponse {
        private UUID id;
        private Denuncia.StatusDenuncia statusAnterior;
        private Denuncia.StatusDenuncia statusNovo;
        private String comentario;
        private LocalDateTime criadoEm;
    }
}
