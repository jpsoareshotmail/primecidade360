package br.com.primecidade360.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NoticiaResponse {
    private UUID id;
    private String titulo;
    private String resumo;
    private String conteudo;
    private String imagemUrl;
    private String imagemCredito;
    private Boolean publicado;
    private LocalDateTime dataPublicacao;
    private String categoria;
    private LocalDateTime criadoEm;
}
