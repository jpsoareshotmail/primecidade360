package br.com.primecidade360.controller;

import br.com.primecidade360.dto.RegistroModuloRequest;
import br.com.primecidade360.dto.RegistroModuloResponse;
import br.com.primecidade360.service.RegistroModuloService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/modulos")
@RequiredArgsConstructor
@Tag(name = "Módulos Setoriais", description = "CRUD genérico para funcionalidades dos módulos municipais")
public class RegistroModuloController {

    private final RegistroModuloService service;

    @GetMapping
    public ResponseEntity<List<RegistroModuloResponse>> listar(
            @RequestParam UUID municipioId,
            @RequestParam String modulo,
            @RequestParam String funcionalidade) {
        return ResponseEntity.ok(service.listar(municipioId, modulo, funcionalidade));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Long>> stats(
            @RequestParam UUID municipioId,
            @RequestParam String modulo) {
        return ResponseEntity.ok(service.stats(municipioId, modulo));
    }

    @PostMapping
    public ResponseEntity<RegistroModuloResponse> criar(@RequestBody RegistroModuloRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.criar(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<RegistroModuloResponse> atualizar(
            @PathVariable UUID id,
            @RequestBody RegistroModuloRequest request) {
        return ResponseEntity.ok(service.atualizar(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remover(@PathVariable UUID id) {
        service.remover(id);
        return ResponseEntity.noContent().build();
    }
}
