package br.com.primecidade360.controller;

import br.com.primecidade360.dto.ContatoRequest;
import br.com.primecidade360.service.EmailService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/contato")
@RequiredArgsConstructor
@Slf4j
public class ContatoController {

    private final EmailService emailService;

    @PostMapping
    public ResponseEntity<Map<String, String>> enviar(@Valid @RequestBody ContatoRequest req) {
        try {
            emailService.enviarContatoInterno(req);
            emailService.enviarConfirmacaoRemetente(req);
            return ResponseEntity.ok(Map.of("mensagem", "Mensagem enviada com sucesso"));
        } catch (Exception e) {
            log.error("Falha no envio de e-mail de contato: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError()
                    .body(Map.of("erro", "Não foi possível enviar a mensagem. Tente novamente mais tarde."));
        }
    }
}
