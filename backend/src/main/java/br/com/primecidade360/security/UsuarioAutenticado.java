package br.com.primecidade360.security;

import br.com.primecidade360.entity.Usuario;
import lombok.Getter;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;

import java.util.List;
import java.util.UUID;

/** Usuário da requisição, com o município lido do banco (nunca do token ou da requisição). */
@Getter
public class UsuarioAutenticado extends User {

    private final UUID municipioId;

    public UsuarioAutenticado(Usuario usuario) {
        super(usuario.getEmail(), usuario.getSenhaHash(),
                List.of(new SimpleGrantedAuthority("ROLE_" + usuario.getPerfil().name())));
        this.municipioId = usuario.getMunicipio() != null ? usuario.getMunicipio().getId() : null;
    }
}
