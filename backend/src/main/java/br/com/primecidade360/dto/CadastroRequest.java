package br.com.primecidade360.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class CadastroRequest {

    @NotBlank(message = "Nome do município é obrigatório")
    private String municipio;

    @NotBlank(message = "Estado é obrigatório")
    @Size(min = 2, max = 2, message = "Estado deve ter 2 caracteres")
    private String estado;

    @NotBlank(message = "CNPJ é obrigatório")
    private String cnpj;

    @NotBlank(message = "Nome do responsável é obrigatório")
    private String responsavel;

    @NotBlank(message = "Cargo é obrigatório")
    private String cargo;

    @NotBlank(message = "E-mail é obrigatório")
    @Email(message = "E-mail inválido")
    private String email;

    private String telefone;

    @NotBlank(message = "Senha é obrigatória")
    @Size(min = 8, message = "Senha deve ter no mínimo 8 caracteres")
    private String senha;

    private String ip;
    private String userAgent;
}
