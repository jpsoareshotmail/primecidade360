package br.com.primecidade360.dto;

import java.time.LocalDateTime;
import java.util.UUID;

/** "autor" só vai para a equipe; para o cidadão, quem responde é a prefeitura. */
public record ChatMensagemResponse(UUID id, boolean daPrefeitura, String autor, String texto, LocalDateTime criadoEm) {
}
