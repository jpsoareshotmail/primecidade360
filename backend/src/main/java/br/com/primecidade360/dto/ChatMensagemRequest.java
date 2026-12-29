package br.com.primecidade360.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ChatMensagemRequest(
        @NotBlank(message = "Escreva a mensagem") @Size(max = 2000, message = "Escreva em até 2.000 caracteres") String texto) {
}
