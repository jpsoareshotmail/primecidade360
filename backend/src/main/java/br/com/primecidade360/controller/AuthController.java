package br.com.primecidade360.controller;

import br.com.primecidade360.dto.CadastroRequest;
import br.com.primecidade360.dto.LoginRequest;
import br.com.primecidade360.dto.LoginResponse;
import br.com.primecidade360.service.AuthService;
import br.com.primecidade360.service.CadastroService;
import br.com.primecidade360.service.ContaInativaException;
import br.com.primecidade360.service.ContaJaAtivaException;
import br.com.primecidade360.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
@Tag(name = "Autenticação", description = "Endpoints de autenticação")
public class AuthController {

    private final AuthService authService;
    private final CadastroService cadastroService;
    private final UsuarioService usuarioService;

    @PostMapping("/login")
    @Operation(summary = "Realizar login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        try {
            return ResponseEntity.ok(authService.login(request));
        } catch (ContaInativaException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("codigo", "CONTA_INATIVA", "email", e.getEmail()));
        }
    }

    @PostMapping("/cadastro")
    @Operation(summary = "Cadastrar prefeitura")
    public ResponseEntity<Map<String, String>> cadastrar(
            @Valid @RequestBody CadastroRequest request,
            HttpServletRequest httpRequest) {
        try {
            String ip = obterIp(httpRequest);
            String ua = httpRequest.getHeader("User-Agent");
            request.setIp(ip);
            request.setUserAgent(ua);
            cadastroService.cadastrar(request);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(Map.of("mensagem", "Cadastro realizado! Verifique seu e-mail para ativar a conta."));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("erro", e.getMessage()));
        }
    }

    private boolean isSenhaForte(String senha) {
        return senha.length() >= 8
            && senha.matches(".*[A-Z].*")
            && senha.matches(".*[a-z].*")
            && senha.matches(".*\\d.*")
            && senha.matches(".*[^A-Za-z0-9].*");
    }

    private String obterIp(HttpServletRequest req) {
        String forwarded = req.getHeader("X-Forwarded-For");
        return (forwarded != null && !forwarded.isBlank())
                ? forwarded.split(",")[0].trim()
                : req.getRemoteAddr();
    }

    @GetMapping("/ativar")
    @Operation(summary = "Ativar conta via token")
    public ResponseEntity<Map<String, String>> ativar(@RequestParam String token) {
        try {
            cadastroService.ativarConta(token);
            return ResponseEntity.ok(Map.of("mensagem", "Conta ativada com sucesso! Você já pode fazer login."));
        } catch (ContaJaAtivaException e) {
            return ResponseEntity.ok(Map.of("codigo", "JA_ATIVO", "mensagem", "Conta já ativada."));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("erro", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.GONE)
                    .body(Map.of("erro", e.getMessage()));
        }
    }

    @PostMapping("/ativar-membro")
    @Operation(summary = "Ativar conta de membro da equipe e definir senha")
    public ResponseEntity<?> ativarMembro(@RequestBody Map<String, String> body) {
        String token = body.getOrDefault("token", "").trim();
        String senha = body.getOrDefault("senha", "").trim();
        if (token.isBlank() || senha.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("erro", "Token e senha são obrigatórios"));
        }
        if (!isSenhaForte(senha)) {
            return ResponseEntity.badRequest().body(Map.of("erro",
                "A senha deve ter no mínimo 8 caracteres, letra maiúscula, minúscula, número e símbolo"));
        }
        try {
            usuarioService.ativarMembro(token, senha);
            return ResponseEntity.ok(Map.of("mensagem", "Conta ativada com sucesso!"));
        } catch (ContaJaAtivaException e) {
            return ResponseEntity.ok(Map.of("codigo", "JA_ATIVO", "mensagem", "Conta já ativada."));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("erro", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.GONE).body(Map.of("erro", e.getMessage()));
        }
    }

    @PostMapping("/reenviar-ativacao")
    @Operation(summary = "Reenviar e-mail de ativação")
    public ResponseEntity<Map<String, String>> reenviarAtivacao(@RequestBody Map<String, String> body) {
        String email    = body.getOrDefault("email", "").trim().toLowerCase();
        String novoEmail = body.getOrDefault("novoEmail", "").trim();
        if (email.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("erro", "E-mail é obrigatório"));
        }
        try {
            cadastroService.reenviarAtivacao(email, novoEmail.isBlank() ? null : novoEmail);
            return ResponseEntity.ok(Map.of("mensagem", "E-mail de ativação reenviado com sucesso."));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("erro", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("erro", e.getMessage()));
        }
    }
}
