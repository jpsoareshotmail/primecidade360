package br.com.primecidade360.controller;

import br.com.primecidade360.dto.ReceitaRequest;
import br.com.primecidade360.dto.ReceitaResponse;
import br.com.primecidade360.service.ReceitaService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/receitas")
@RequiredArgsConstructor
@Tag(name = "Receitas", description = "Gestao de receitas municipais")
public class ReceitaController {

    private final ReceitaService service;

    @GetMapping
    public ResponseEntity<Page<ReceitaResponse>> listar(
            @RequestParam UUID municipioId,
            @RequestParam(defaultValue = "") String search,
            @RequestParam(defaultValue = "") String categoria,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(service.listar(municipioId, search, categoria, page, size));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> stats(
            @RequestParam UUID municipioId,
            @RequestParam(defaultValue = "0") int ano) {
        int anoEfetivo = ano == 0 ? java.time.LocalDate.now().getYear() : ano;
        return ResponseEntity.ok(service.stats(municipioId, anoEfetivo));
    }

    @PostMapping
    public ResponseEntity<ReceitaResponse> criar(@Valid @RequestBody ReceitaRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.criar(req));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ReceitaResponse> atualizar(
            @PathVariable UUID id,
            @Valid @RequestBody ReceitaRequest req) {
        return ResponseEntity.ok(service.atualizar(id, req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remover(@PathVariable UUID id) {
        service.remover(id);
        return ResponseEntity.noContent().build();
    }
}
