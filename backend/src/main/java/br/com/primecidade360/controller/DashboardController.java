package br.com.primecidade360.controller;

import br.com.primecidade360.dto.DashboardSummaryResponse;
import br.com.primecidade360.dto.IndicadorCategoriaResponse;
import br.com.primecidade360.service.DashboardService;
import br.com.primecidade360.service.IndicadorService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboard", description = "Endpoints do painel principal")
public class DashboardController {

    private final DashboardService dashboardService;
    private final IndicadorService indicadorService;

    @GetMapping("/summary")
    @Operation(summary = "Resumo do dashboard", description = "Retorna KPIs gerais do município")
    public ResponseEntity<DashboardSummaryResponse> getSummary(
            @RequestParam(defaultValue = "11111111-0000-0000-0000-000000000001") UUID municipioId) {
        return ResponseEntity.ok(dashboardService.getSummary(municipioId));
    }

    @GetMapping("/indicadores")
    @Operation(summary = "Indicadores por categoria", description = "Retorna indicadores agrupados por categoria")
    public ResponseEntity<List<IndicadorCategoriaResponse>> getIndicadores(
            @RequestParam(defaultValue = "11111111-0000-0000-0000-000000000001") UUID municipioId) {
        return ResponseEntity.ok(indicadorService.findAllGroupedByCategoria(municipioId));
    }
}
