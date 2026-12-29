package br.com.primecidade360.controller;

import br.com.primecidade360.dto.CadastroCidadaoRequest;
import br.com.primecidade360.dto.LoginRequest;
import br.com.primecidade360.dto.LoginResponse;
import br.com.primecidade360.service.AuthService;
import br.com.primecidade360.service.ContaInativaException;
import br.com.primecidade360.security.IpVisitante;
import br.com.primecidade360.security.LimiteDeUso;
import br.com.primecidade360.service.ContaJaAtivaException;
import br.com.primecidade360.service.ContaService;
import br.com.primecidade360.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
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
    private final UsuarioService usuarioService;
    private final ContaService contaService;
    private final LimiteDeUso limite;

    @PostMapping("/login")
    @Operation(summary = "Realizar login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        try {
            return ResponseEntity.ok(authService.login(request));
        } catch (ContaInativaException e) {
            String codigo = request.isCidadao() && contaService.retomarCadastro(e.getEmail()) ? "CADASTRO_PENDENTE" : "CONTA_INATIVA";
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("codigo", codigo, "email", e.getEmail()));
        }
    }

    /** A resposta é a mesma para e-mail novo ou já cadastrado, para não revelar quem tem conta. */
    @PostMapping("/cidadao")
    @ResponseStatus(HttpStatus.ACCEPTED)
    @Operation(summary = "Cadastrar cidadão")
    public void cadastrarCidadao(@Valid @RequestBody CadastroCidadaoRequest dados, HttpServletRequest req) {
        limite.exigir("cadastro", req, 20);
        contaService.cadastrar(dados, IpVisitante.de(req), req.getHeader("User-Agent"));
    }

    @PostMapping("/senha/codigo")
    @ResponseStatus(HttpStatus.ACCEPTED)
    @Operation(summary = "Enviar código para criar ou trocar a senha")
    public void pedirCodigo(@Valid @RequestBody PedidoCodigo dados, HttpServletRequest req) {
        limite.exigir("cadastro", req, 20);
        contaService.pedirCodigo(dados.email(), dados.cidadao());
    }

    @PostMapping("/senha")
    @Operation(summary = "Criar ou trocar a senha com o código do e-mail")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void definirSenha(@Valid @RequestBody NovaSenha dados, HttpServletRequest req) {
        limite.exigir("senha", req, 30);
        contaService.definirSenha(dados.email(), dados.codigo(), dados.senha(), dados.cidadao());
    }

    public record PedidoCodigo(@NotBlank(message = "E-mail é obrigatório") @Email(message = "E-mail inválido") String email, boolean cidadao) {}

    public record NovaSenha(@NotBlank(message = "E-mail é obrigatório") String email,
                            @NotBlank(message = "Código é obrigatório") String codigo,
                            @NotBlank(message = "Senha é obrigatória") String senha, boolean cidadao) {}

    @PostMapping("/ativar-membro")
    @Operation(summary = "Ativar conta de membro da equipe e definir senha")
    public ResponseEntity<?> ativarMembro(@RequestBody Map<String, String> body) {
        String token = body.getOrDefault("token", "").trim();
        String senha = body.getOrDefault("senha", "").trim();
        if (token.isBlank() || senha.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("erro", "Token e senha são obrigatórios"));
        }
        if (!ContaService.senhaForte(senha)) {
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
        String email = body.getOrDefault("email", "").trim().toLowerCase();
        if (email.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("erro", "E-mail é obrigatório"));
        }
        usuarioService.reenviarAtivacao(email);
        return ResponseEntity.ok(Map.of("mensagem",
                "Se houver um convite pendente com este e-mail, enviaremos um novo link de ativação."));
    }
}
