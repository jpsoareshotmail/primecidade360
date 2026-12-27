package br.com.primecidade360.controller;

import br.com.primecidade360.dto.ImpostoMunicipeResponse;
import br.com.primecidade360.service.ImpostoMunicipeService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/impostos-municipe")
@RequiredArgsConstructor
@Tag(name = "Impostos Munícipe", description = "Extrato de impostos de pessoas físicas")
public class ImpostoMunicipeController {

    private final ImpostoMunicipeService service;

    @GetMapping
    public ResponseEntity<Page<ImpostoMunicipeResponse>> listar(
            @RequestParam UUID municipeId,
            @RequestParam(defaultValue = "") String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        return ResponseEntity.ok(service.listar(municipeId, status, page, size));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> stats(@RequestParam UUID municipeId) {
        return ResponseEntity.ok(service.stats(municipeId));
    }
}
