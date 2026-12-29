package br.com.primecidade360.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.util.List;

/** Conversa com o assistente do site, da mais antiga para a mais nova; a última mensagem é a pergunta. */
public record AssistenteRequest(@NotEmpty(message = "Escreva a sua pergunta") @Size(max = 40, message = "Conversa muito longa") List<@NotNull @Valid Mensagem> mensagens) {

    public record Mensagem(boolean minha, @NotBlank(message = "Escreva a sua pergunta") @Size(max = 8000, message = "Mensagem muito longa") String texto) {}
}
