package br.com.primecidade360.dto;

import jakarta.validation.constraints.*;

import java.time.LocalDate;

public record CadastroCidadaoRequest(
        @NotBlank(message = "Nome é obrigatório") @Size(max = 150, message = "Nome muito longo") String nome,
        @NotBlank(message = "CPF é obrigatório") @Size(max = 14, message = "CPF inválido") String cpf,
        @NotNull(message = "Data de nascimento é obrigatória") @Past(message = "Data de nascimento inválida") LocalDate dataNascimento,
        @NotBlank(message = "E-mail é obrigatório") @Email(message = "E-mail inválido") @Size(max = 200, message = "E-mail muito longo") String email,
        @Size(max = 30, message = "Telefone muito longo") String telefone,
        @AssertTrue(message = "É preciso aceitar o aviso de privacidade") boolean aceite) {
}
