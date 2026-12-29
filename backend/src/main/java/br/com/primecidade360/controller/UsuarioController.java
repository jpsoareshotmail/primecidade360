package br.com.primecidade360.controller;

import br.com.primecidade360.dto.CreateUsuarioRequest;
import br.com.primecidade360.dto.UpdateUsuarioRequest;
import br.com.primecidade360.dto.UsuarioDto;
import br.com.primecidade360.entity.Municipio;
import br.com.primecidade360.entity.Usuario;
import br.com.primecidade360.repository.UsuarioRepository;
import br.com.primecidade360.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/usuarios")
@RequiredArgsConstructor
@Tag(name = "Usuários", description = "Gerenciamento de usuários do município")
public class UsuarioController {

    private final UsuarioService usuarioService;
    private final UsuarioRepository usuarioRepository;

    @GetMapping
    @Operation(summary = "Listar usuários do município")
    public ResponseEntity<List<UsuarioDto>> listar(@AuthenticationPrincipal UserDetails userDetails) {
        Usuario atual = resolverUsuario(userDetails);
        verificarAdmin(atual);
        return ResponseEntity.ok(usuarioService.listar(atual.getMunicipio().getId()));
    }

    @PostMapping
    @Operation(summary = "Criar usuário")
    public ResponseEntity<?> criar(
            @Valid @RequestBody CreateUsuarioRequest req,
            @AuthenticationPrincipal UserDetails userDetails) {
        Usuario atual = resolverUsuario(userDetails);
        verificarAdmin(atual);
        try {
            Municipio m = atual.getMunicipio();
            UsuarioDto dto = usuarioService.criar(req, m.getId(), m.getNome(), m.getEstado());
            return ResponseEntity.status(HttpStatus.CREATED).body(dto);
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("erro", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("erro", e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualizar usuário")
    public ResponseEntity<?> atualizar(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateUsuarioRequest req,
            @AuthenticationPrincipal UserDetails userDetails) {
        Usuario atual = resolverUsuario(userDetails);
        verificarAdmin(atual);
        try {
            return ResponseEntity.ok(usuarioService.atualizar(id, req, atual.getMunicipio().getId()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("erro", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("erro", e.getMessage()));
        }
    }

    @PostMapping("/{id}/reenviar-convite")
    @Operation(summary = "Reenviar link de ativação para membro pendente")
    public ResponseEntity<?> reenviarConvite(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails userDetails) {
        Usuario atual = resolverUsuario(userDetails);
        verificarAdmin(atual);
        try {
            usuarioService.reenviarConvite(id, atual.getMunicipio().getId());
            return ResponseEntity.ok(Map.of("mensagem", "Convite reenviado com sucesso"));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("erro", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("erro", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Remover usuário")
    public ResponseEntity<?> remover(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails userDetails) {
        Usuario atual = resolverUsuario(userDetails);
        verificarAdmin(atual);
        try {
            usuarioService.remover(id, atual.getMunicipio().getId(), atual.getId());
            return ResponseEntity.noContent().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("erro", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("erro", e.getMessage()));
        }
    }

    private Usuario resolverUsuario(UserDetails userDetails) {
        return usuarioRepository.findById(UUID.fromString(userDetails.getUsername()))
                .orElseThrow(() -> new IllegalStateException("Usuário não encontrado"));
    }

    private void verificarAdmin(Usuario usuario) {
        if (!usuario.getPerfil().isAdminTier()) {
            throw new org.springframework.security.access.AccessDeniedException("Acesso restrito a administradores");
        }
    }
}
