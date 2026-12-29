package br.com.primecidade360.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record NoticiaRequest(
        @NotBlank(message = "Título é obrigatório") @Size(max = 300, message = "Título muito longo") String titulo,
        @Size(max = 500, message = "Resumo muito longo") String resumo,
        @NotBlank(message = "Texto é obrigatório") @Size(max = 20000, message = "Texto muito longo") String conteudo,
        @NotBlank(message = "Categoria é obrigatória") @Size(max = 100, message = "Categoria muito longa") String categoria,
        boolean publicado,
        @Size(max = 200, message = "Crédito da foto muito longo") String imagemCredito) {
}
