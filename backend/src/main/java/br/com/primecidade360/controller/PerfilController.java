package br.com.primecidade360.controller;

import br.com.primecidade360.dto.PerfilResponse;
import br.com.primecidade360.entity.Municipio;
import br.com.primecidade360.entity.Usuario;
import br.com.primecidade360.repository.UsuarioRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/perfil")
@RequiredArgsConstructor
@Tag(name = "Perfil", description = "Dados do usuário autenticado")
public class PerfilController {

    private final UsuarioRepository usuarioRepository;

    @GetMapping
    @Operation(summary = "Retorna perfil do usuário autenticado")
    public ResponseEntity<PerfilResponse> getPerfil(@AuthenticationPrincipal UserDetails userDetails) {
        Usuario usuario = usuarioRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new IllegalStateException("Usuário não encontrado"));

        Municipio m = usuario.getMunicipio();

        return ResponseEntity.ok(PerfilResponse.builder()
                .usuarioId(usuario.getId())
                .nome(usuario.getNome())
                .email(usuario.getEmail())
                .perfil(usuario.getPerfil().name())
                .municipioId(m != null ? m.getId() : null)
                .municipioNome(m != null ? m.getNome() : null)
                .municipioEstado(m != null ? m.getEstado() : null)
                .municipioCnpj(m != null ? m.getCnpj() : null)
                .municipioCodigoIbge(m != null ? m.getCodigoIbge() : null)
                .municipioPopulacao(m != null ? m.getPopulacao() : null)
                .municipioAreaKm2(m != null ? m.getAreaKm2() : null)
                .municipioBrasaoUrl(m != null ? m.getBrasaoUrl() : null)
                .build());
    }
}
