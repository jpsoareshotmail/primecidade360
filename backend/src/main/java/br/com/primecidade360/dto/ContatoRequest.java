package br.com.primecidade360.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ContatoRequest {

    @NotBlank(message = "Nome é obrigatório")
    @Size(max = 150)
    private String nome;

    @NotBlank(message = "E-mail é obrigatório")
    @Email(message = "E-mail inválido")
    @Size(max = 255)
    private String email;

    @Size(max = 30)
    private String telefone;

    @Size(max = 150)
    private String municipio;

    @NotBlank(message = "Assunto é obrigatório")
    @Size(max = 100)
    private String assunto;

    @NotBlank(message = "Mensagem é obrigatória")
    @Size(max = 2000, message = "Mensagem deve ter no máximo 2000 caracteres")
    private String mensagem;
}
