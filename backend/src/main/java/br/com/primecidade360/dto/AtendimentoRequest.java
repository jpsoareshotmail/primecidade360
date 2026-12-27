package br.com.primecidade360.dto;

import br.com.primecidade360.entity.Atendimento;
import jakarta.validation.constraints.*;

import java.util.UUID;

public record AtendimentoRequest(
        @NotNull(message = "Escolha a prefeitura") UUID municipioId,
        @NotNull(message = "Escolha o tipo de atendimento") Atendimento.Tipo tipo,
        @NotBlank(message = "Assunto é obrigatório") @Size(max = 100, message = "Assunto muito longo") String assunto,
        @NotBlank(message = "Título é obrigatório") @Size(max = 300, message = "Título muito longo") String titulo,
        @NotBlank(message = "Descrição é obrigatória") @Size(max = 10000, message = "Descrição muito longa") String descricao,
        boolean anonimo,
        @Size(max = 150, message = "Nome muito longo") String nome,
        @Size(max = 20, message = "Documento muito longo") String documento,
        @Email(message = "E-mail inválido") @Size(max = 200, message = "E-mail muito longo") String email,
        @Size(max = 30, message = "Telefone muito longo") String telefone) {
}
