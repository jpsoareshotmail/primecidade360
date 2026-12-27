package br.com.primecidade360.controller;

import br.com.primecidade360.dto.EmpresaRequest;
import br.com.primecidade360.dto.EmpresaResponse;
import br.com.primecidade360.service.EmpresaService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/empresas")
@RequiredArgsConstructor
@Tag(name = "Empresas", description = "Cadastro e gestão de empresas")
public class EmpresaController {

    private final EmpresaService service;

    @GetMapping
    public ResponseEntity<Page<EmpresaResponse>> listar(
            @RequestParam UUID municipioId,
            @RequestParam(defaultValue = "") String search,
            @RequestParam(defaultValue = "") String situacao,
            @RequestParam(defaultValue = "") String regime,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(service.listar(municipioId, search, situacao, regime, page, size));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Long>> stats(@RequestParam UUID municipioId) {
        return ResponseEntity.ok(service.stats(municipioId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<EmpresaResponse> buscar(@PathVariable UUID id) {
        return ResponseEntity.ok(service.buscar(id));
    }

    @PostMapping
    public ResponseEntity<EmpresaResponse> criar(@Valid @RequestBody EmpresaRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.criar(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<EmpresaResponse> atualizar(
            @PathVariable UUID id,
            @Valid @RequestBody EmpresaRequest request) {
        return ResponseEntity.ok(service.atualizar(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remover(@PathVariable UUID id) {
        service.remover(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/exportar-csv")
    public ResponseEntity<byte[]> exportarCsv(@RequestParam UUID municipioId) {
        String csv = service.exportarCsv(municipioId);
        byte[] bytes = csv.getBytes(StandardCharsets.UTF_8);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"empresas.csv\"")
                .contentType(MediaType.parseMediaType("text/csv;charset=UTF-8"))
                .body(bytes);
    }
}
