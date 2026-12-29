package br.com.primecidade360.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LoginRequest {
    @NotBlank(message = "Email é obrigatório")
    @Email(message = "Email inválido")
    private String email;

    @NotBlank(message = "Senha é obrigatória")
    private String senha;

    /** Entrada pela área do cidadão. O mesmo e-mail pode ter também uma conta de servidor. */
    private boolean cidadao;
}
