package br.com.primecidade360.security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import java.util.UUID;

/** Barra qualquer rota chamada com o municipioId de outra prefeitura, inclusive rotas futuras. */
@Component
@RequiredArgsConstructor
public class MunicipioInterceptor implements HandlerInterceptor {

    private final AcessoMunicipio acesso;

    @Override
    public boolean preHandle(@NonNull HttpServletRequest request, @NonNull HttpServletResponse response,
                             @NonNull Object handler) {
        String[] ids = request.getParameterValues("municipioId");
        if (ids != null) {
            for (String id : ids) {
                UUID municipioId;
                try {
                    municipioId = UUID.fromString(id.trim());
                } catch (IllegalArgumentException e) {
                    continue; // formato inválido: o próprio controller responde 400
                }
                acesso.exigirSeAutenticado(municipioId);
            }
        }
        return true;
    }
}
