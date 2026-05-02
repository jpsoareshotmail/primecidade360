package br.com.primecidade360.controller;

import br.com.primecidade360.dto.ObraRequest;
import br.com.primecidade360.dto.ObraResponse;
import br.com.primecidade360.entity.Obra;
import br.com.primecidade360.service.ObraService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/obras")
@RequiredArgsConstructor
@Tag(name = "Obras", description = "Endpoints de obras públicas")
public class ObraController {

    private final ObraService obraService;

    @GetMapping
    @Operation(summary = "Listar obras", description = "Retorna obras do município com filtros opcionais")
    public ResponseEntity<List<ObraResponse>> listar(
            @RequestParam(defaultValue = "11111111-0000-0000-0000-000000000001") UUID municipioId,
            @RequestParam(required = false) Obra.StatusObra status) {

        if (status != null) {
            return ResponseEntity.ok(obraService.findByMunicipioAndStatus(municipioId, status));
        }
        return ResponseEntity.ok(obraService.findByMunicipio(municipioId));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Buscar obra", description = "Retorna detalhes de uma obra")
    public ResponseEntity<ObraResponse> buscar(@PathVariable UUID id) {
        return ResponseEntity.ok(obraService.findById(id));
    }

    @PostMapping
    @Operation(summary = "Criar obra", description = "Cria nova obra pública")
    public ResponseEntity<ObraResponse> criar(@Valid @RequestBody ObraRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(obraService.create(request));
    }
}
