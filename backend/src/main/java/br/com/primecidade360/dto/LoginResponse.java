package br.com.primecidade360.dto;

import br.com.primecidade360.entity.Usuario;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LoginResponse {
    private String token;
    private String tipo;
    private UUID usuarioId;
    private String nome;
    private String email;
    private Usuario.Perfil perfil;
    private Long expiracaoMs;
    private UUID municipioId;
    private String municipioNome;
    private String municipioEstado;
}
