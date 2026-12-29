package br.com.primecidade360.controller;

import br.com.primecidade360.dto.PerfilResponse;
import br.com.primecidade360.entity.Municipio;
import br.com.primecidade360.entity.Usuario;
import br.com.primecidade360.repository.UsuarioRepository;
import br.com.primecidade360.security.LimiteDeUso;
import br.com.primecidade360.security.UsuarioAutenticado;
import br.com.primecidade360.service.ContaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/perfil")
@RequiredArgsConstructor
@Tag(name = "Perfil", description = "Dados do usuário autenticado")
public class PerfilController {

    private final UsuarioRepository usuarioRepository;
    private final ContaService contaService;
    private final LimiteDeUso limite;

    record TrocaDeSenha(@NotBlank(message = "Senha atual é obrigatória") String atual,
                        @NotBlank(message = "Nova senha é obrigatória") String nova) {}

    @PutMapping("/senha")
    @Operation(summary = "Trocar a própria senha")
    public ResponseEntity<Void> trocarSenha(@Valid @RequestBody TrocaDeSenha dados, HttpServletRequest req,
                                            @AuthenticationPrincipal UsuarioAutenticado logado) {
        limite.exigir("trocar-senha:" + logado.getId(), req, 10);
        contaService.trocarSenha(logado.getId(), dados.atual(), dados.nova());
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    @Operation(summary = "Retorna perfil do usuário autenticado")
    public ResponseEntity<PerfilResponse> getPerfil(@AuthenticationPrincipal UsuarioAutenticado logado) {
        Usuario usuario = usuarioRepository.findById(logado.getId())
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
