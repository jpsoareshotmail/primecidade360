package br.com.primecidade360.controller;

import br.com.primecidade360.dto.AssistenteRequest;
import br.com.primecidade360.security.LimiteDeUso;
import br.com.primecidade360.service.AssistenteService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.StreamingResponseBody;

import java.io.InputStream;

@RestController
@RequestMapping("/api/v1/assistente")
@RequiredArgsConstructor
public class AssistenteController {

    private final AssistenteService service;
    private final LimiteDeUso limite;

    @PostMapping
    public ResponseEntity<StreamingResponseBody> perguntar(@Valid @RequestBody AssistenteRequest dados, HttpServletRequest req) {
        limite.exigir("assistente", req, 15);
        InputStream resposta = service.perguntar(dados.mensagens());
        return ResponseEntity.ok().contentType(MediaType.TEXT_EVENT_STREAM)
                .header("Cache-Control", "no-store").header("X-Accel-Buffering", "no")
                .body(saida -> {
                    try (resposta) {
                        byte[] pedaco = new byte[2048];
                        for (int n; (n = resposta.read(pedaco)) != -1; ) {
                            saida.write(pedaco, 0, n);
                            saida.flush();
                        }
                    }
                });
    }
}
