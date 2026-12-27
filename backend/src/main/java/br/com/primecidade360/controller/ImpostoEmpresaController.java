package br.com.primecidade360.controller;

import br.com.primecidade360.dto.ImpostoEmpresaRequest;
import br.com.primecidade360.dto.ImpostoEmpresaResponse;
import br.com.primecidade360.dto.ImpostoPagamentoRequest;
import br.com.primecidade360.service.ImpostoEmpresaService;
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
@RequestMapping("/api/v1/impostos-empresa")
@RequiredArgsConstructor
@Tag(name = "Impostos por Empresa", description = "Lançamento e gestão de impostos das empresas")
public class ImpostoEmpresaController {

    private final ImpostoEmpresaService service;

    @GetMapping
    public ResponseEntity<Page<ImpostoEmpresaResponse>> listar(
            @RequestParam UUID empresaId,
            @RequestParam(defaultValue = "") String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        return ResponseEntity.ok(service.listar(empresaId, status, page, size));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> stats(@RequestParam UUID empresaId) {
        return ResponseEntity.ok(service.stats(empresaId));
    }

    @PostMapping
    public ResponseEntity<ImpostoEmpresaResponse> criar(@Valid @RequestBody ImpostoEmpresaRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.criar(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ImpostoEmpresaResponse> atualizar(
            @PathVariable UUID id,
            @Valid @RequestBody ImpostoEmpresaRequest request) {
        return ResponseEntity.ok(service.atualizar(id, request));
    }

    @PostMapping("/{id}/pagar")
    public ResponseEntity<ImpostoEmpresaResponse> registrarPagamento(
            @PathVariable UUID id,
            @Valid @RequestBody ImpostoPagamentoRequest request) {
        return ResponseEntity.ok(service.registrarPagamento(id, request));
    }

    @PostMapping("/{id}/cancelar")
    public ResponseEntity<ImpostoEmpresaResponse> cancelar(@PathVariable UUID id) {
        service.cancelar(id);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remover(@PathVariable UUID id) {
        service.remover(id);
        return ResponseEntity.noContent().build();
    }
}
