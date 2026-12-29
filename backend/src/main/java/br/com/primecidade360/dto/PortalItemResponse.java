package br.com.primecidade360.dto;

import br.com.primecidade360.entity.PortalItem;

import java.time.LocalDate;
import java.util.UUID;

public record PortalItemResponse(UUID id, PortalItem.Tipo tipo, String titulo, String grupo, String descricao, String local,
                                 String telefone, String horario, LocalDate data, String link) {
}
