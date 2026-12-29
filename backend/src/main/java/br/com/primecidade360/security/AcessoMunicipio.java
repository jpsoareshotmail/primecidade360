package br.com.primecidade360.security;

import br.com.primecidade360.config.CidadeInstalada;
import br.com.primecidade360.entity.Municipio;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.UUID;

/** Garante que só os dados da cidade deste ambiente sejam usados, e apenas por contas dela. */
@Component
@RequiredArgsConstructor
public class AcessoMunicipio {

    private final CidadeInstalada cidade;

    public void exigir(UUID municipioId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (!cidade.eh(municipioId)
                || auth == null
                || !(auth.getPrincipal() instanceof UsuarioAutenticado usuario)
                || !municipioId.equals(usuario.getMunicipioId())) {
            throw new AccessDeniedException("Acesso restrito aos dados do próprio município");
        }
    }

    /** Município da conta logada, para rotas que não recebem o município de fora. */
    public UUID meuMunicipio() {
        UUID id = UsuarioAutenticado.atual().map(UsuarioAutenticado::getMunicipioId).orElse(null);
        exigir(id);
        return id;
    }

    /** Para rotas públicas: visitantes passam, desde que peçam dados da cidade deste ambiente. */
    public void exigirPublico(UUID municipioId) {
        if (!cidade.eh(municipioId)) throw new AccessDeniedException("Este ambiente é de outra cidade");
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof UsuarioAutenticado) {
            exigir(municipioId);
        }
    }

    public boolean daCidade(Municipio municipio) {
        return municipio != null && cidade.eh(municipio.getId());
    }

    public void exigir(Municipio municipio) {
        exigir(municipio != null ? municipio.getId() : null);
    }
}
