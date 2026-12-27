package br.com.primecidade360.controller;

import br.com.primecidade360.dto.ArrecadacaoItemResponse;
import br.com.primecidade360.service.ArrecadacaoService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/arrecadacao")
@RequiredArgsConstructor
@Tag(name = "Arrecadacao", description = "Visao unificada de impostos de pessoas fisicas e juridicas")
public class ArrecadacaoController {

    private final ArrecadacaoService service;

    @GetMapping
    public ResponseEntity<Page<ArrecadacaoItemResponse>> listar(
            @RequestParam UUID municipioId,
            @RequestParam(defaultValue = "") String status,
            @RequestParam(defaultValue = "") String tipo,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(service.listar(municipioId, status, tipo, page, size));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> stats(
            @RequestParam UUID municipioId,
            @RequestParam(defaultValue = "0") int ano) {
        int anoEfetivo = ano == 0 ? java.time.LocalDate.now().getYear() : ano;
        return ResponseEntity.ok(service.stats(municipioId, anoEfetivo));
    }
}
