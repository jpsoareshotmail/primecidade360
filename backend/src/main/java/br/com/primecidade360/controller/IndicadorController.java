package br.com.primecidade360.controller;

import br.com.primecidade360.dto.IndicadorCategoriaResponse;
import br.com.primecidade360.dto.IndicadorResponse;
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

    @GetMapping
    @Operation(summary = "Listar indicadores", description = "Retorna todos os indicadores com último valor")
    public ResponseEntity<List<IndicadorResponse>> listar() {
        return ResponseEntity.ok(indicadorService.findAll());
    }

    @GetMapping("/categorias")
    @Operation(summary = "Indicadores por categoria", description = "Retorna indicadores agrupados por categoria")
    public ResponseEntity<List<IndicadorCategoriaResponse>> porCategoria() {
        return ResponseEntity.ok(indicadorService.findAllGroupedByCategoria());
    }

    @GetMapping("/{id}/valores")
    @Operation(summary = "Histórico de valores", description = "Retorna histórico de valores de um indicador")
    public ResponseEntity<List<ValorIndicadorResponse>> historico(
            @PathVariable UUID id,
            @RequestParam(defaultValue = "12") int meses) {
        return ResponseEntity.ok(indicadorService.findHistorico(id, meses));
    }
}
