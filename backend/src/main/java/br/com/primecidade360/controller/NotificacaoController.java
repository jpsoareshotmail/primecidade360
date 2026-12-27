package br.com.primecidade360.controller;

import br.com.primecidade360.dto.NotificacaoResponse;
import br.com.primecidade360.service.NotificacaoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/notificacoes")
@RequiredArgsConstructor
public class NotificacaoController {

    private final NotificacaoService notificacaoService;

    @GetMapping
    public ResponseEntity<List<NotificacaoResponse>> listar(
            @RequestParam UUID municipioId) {
        return ResponseEntity.ok(notificacaoService.listar(municipioId));
    }
}
