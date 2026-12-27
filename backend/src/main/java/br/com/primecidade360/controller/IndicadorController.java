package br.com.primecidade360.controller;

import br.com.primecidade360.dto.IndicadorCategoriaResponse;
import br.com.primecidade360.dto.ValorIndicadorResponse;
import br.com.primecidade360.service.IndicadorService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/indicadores")
@RequiredArgsConstructor
@Tag(name = "Indicadores", description = "Endpoints de indicadores municipais")
public class IndicadorController {

    private final IndicadorService indicadorService;

    @GetMapping("/categorias")
    @Operation(summary = "Indicadores por categoria")
    public ResponseEntity<List<IndicadorCategoriaResponse>> porCategoria(
            @RequestParam UUID municipioId) {
        return ResponseEntity.ok(indicadorService.findAllGroupedByCategoria(municipioId));
    }

    @GetMapping("/{id}/valores")
    @Operation(summary = "Histórico de valores")
    public ResponseEntity<List<ValorIndicadorResponse>> historico(
            @PathVariable UUID id,
            @RequestParam UUID municipioId,
            @RequestParam(defaultValue = "12") int meses) {
        return ResponseEntity.ok(indicadorService.findHistorico(id, municipioId, meses));
    }
}
