package br.com.primecidade360.controller;

import br.com.primecidade360.dto.BoletoEmailRequest;
import br.com.primecidade360.dto.BoletoResponse;
import br.com.primecidade360.service.BoletoService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/boleto")
@RequiredArgsConstructor
@Tag(name = "Boleto", description = "Demonstrativos de débito (sem integração bancária)")
public class BoletoController {

    private final BoletoService service;

    @PostMapping("/gerar")
    public ResponseEntity<BoletoResponse> gerar(
            @RequestParam UUID impostoId,
            @RequestParam String origem) {
        return ResponseEntity.ok(service.gerarBoleto(impostoId, origem));
    }

    @PostMapping("/enviar-email")
    public ResponseEntity<Map<String, Object>> enviarEmail(@RequestBody BoletoEmailRequest req) {
        return ResponseEntity.ok(service.enviarEmail(req));
    }
}
