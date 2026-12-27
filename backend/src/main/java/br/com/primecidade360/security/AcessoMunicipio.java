package br.com.primecidade360.security;

import br.com.primecidade360.entity.Municipio;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.UUID;

/** Garante que o usuário autenticado só acesse dados do próprio município. */
@Component
public class AcessoMunicipio {

    public void exigir(UUID municipioId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (municipioId == null
                || auth == null
                || !(auth.getPrincipal() instanceof UsuarioAutenticado usuario)
                || !municipioId.equals(usuario.getMunicipioId())) {
            throw new AccessDeniedException("Acesso restrito aos dados do próprio município");
        }
    }

    /** Para rotas públicas: visitantes passam, mas quem está logado fica restrito ao próprio município. */
    public void exigirSeAutenticado(UUID municipioId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof UsuarioAutenticado) {
            exigir(municipioId);
        }
    }

    public void exigir(Municipio municipio) {
        exigir(municipio != null ? municipio.getId() : null);
    }
}
