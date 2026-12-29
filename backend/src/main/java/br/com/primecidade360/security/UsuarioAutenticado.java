package br.com.primecidade360.security;

import br.com.primecidade360.entity.Usuario;
import lombok.Getter;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.User;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/** Usuário da requisição, identificado pelo id (o e-mail pode ter duas contas), com o município lido do banco (nunca do token ou da requisição). */
@Getter
public class UsuarioAutenticado extends User {

    private final UUID id;
    private final Usuario.Perfil perfil;
    private final UUID municipioId;

    public UsuarioAutenticado(Usuario usuario) {
        super(usuario.getId().toString(), usuario.getSenhaHash(),
                List.of(new SimpleGrantedAuthority("ROLE_" + usuario.getPerfil().name())));
        this.id = usuario.getId();
        this.perfil = usuario.getPerfil();
        this.municipioId = usuario.getMunicipio() != null ? usuario.getMunicipio().getId() : null;
    }

    /** Quem está logado nesta requisição; vazio para visitantes. */
    public static Optional<UsuarioAutenticado> atual() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        return auth != null && auth.getPrincipal() instanceof UsuarioAutenticado u ? Optional.of(u) : Optional.empty();
    }
}
