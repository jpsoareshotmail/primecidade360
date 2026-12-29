package br.com.primecidade360.dto;

import br.com.primecidade360.entity.PortalItem;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record PortalItemRequest(
        @NotNull(message = "Tipo é obrigatório") PortalItem.Tipo tipo,
        @NotBlank(message = "Nome é obrigatório") @Size(max = 200, message = "Nome muito longo") String titulo,
        @Size(max = 100, message = "Grupo muito longo") String grupo,
        @Size(max = 2000, message = "Descrição muito longa") String descricao,
        @Size(max = 250, message = "Local muito longo") String local,
        @Size(max = 40, message = "Telefone muito longo") String telefone,
        @Size(max = 150, message = "Horário muito longo") String horario,
        LocalDate data,
        // Só https: impede publicar link que execute código na página
        @Pattern(regexp = "|https://\\S+", message = "Link: use o endereço completo, começando com https://")
        @Size(max = 500, message = "Link muito longo") String link) {
}
