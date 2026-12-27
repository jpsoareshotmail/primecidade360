package br.com.primecidade360.controller;

import br.com.primecidade360.dto.MunicipeImportResultDto;
import br.com.primecidade360.dto.MunicipeRequest;
import br.com.primecidade360.dto.MunicipeResponse;
import br.com.primecidade360.service.MunicipeService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/municipes")
@RequiredArgsConstructor
@Tag(name = "Munícipes", description = "Cadastro e gestão de munícipes")
public class MunicipeController {

    private final MunicipeService service;

    @GetMapping
    public ResponseEntity<Page<MunicipeResponse>> listar(
            @RequestParam UUID municipioId,
            @RequestParam(defaultValue = "") String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(service.listar(municipioId, search, page, size));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Long>> stats(@RequestParam UUID municipioId) {
        return ResponseEntity.ok(service.stats(municipioId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<MunicipeResponse> buscar(@PathVariable UUID id) {
        return ResponseEntity.ok(service.buscar(id));
    }

    @PostMapping
    public ResponseEntity<MunicipeResponse> criar(@Valid @RequestBody MunicipeRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.criar(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<MunicipeResponse> atualizar(
            @PathVariable UUID id,
            @Valid @RequestBody MunicipeRequest request) {
        return ResponseEntity.ok(service.atualizar(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remover(@PathVariable UUID id) {
        service.remover(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/importar-csv")
    public ResponseEntity<MunicipeImportResultDto> importarCsv(
            @RequestParam UUID municipioId,
            @RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(service.importarCsv(municipioId, file));
    }

    @GetMapping("/exportar-csv")
    public ResponseEntity<byte[]> exportarCsv(@RequestParam UUID municipioId) {
        String csv = service.exportarCsv(municipioId);
        byte[] bytes = csv.getBytes(java.nio.charset.StandardCharsets.UTF_8);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"municipes.csv\"")
                .contentType(MediaType.parseMediaType("text/csv;charset=UTF-8"))
                .body(bytes);
    }

    @GetMapping("/template-csv")
    public ResponseEntity<byte[]> downloadTemplate() {
        String csv = service.gerarTemplateCsv();
        byte[] bytes = csv.getBytes(java.nio.charset.StandardCharsets.UTF_8);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"template_municipes.csv\"")
                .contentType(MediaType.parseMediaType("text/csv;charset=UTF-8"))
                .body(bytes);
    }
}
