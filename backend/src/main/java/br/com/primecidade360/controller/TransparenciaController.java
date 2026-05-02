package br.com.primecidade360.controller;

import br.com.primecidade360.dto.ContratoResponse;
import br.com.primecidade360.dto.DespesaResponse;
import br.com.primecidade360.dto.ReceitaResponse;
import br.com.primecidade360.service.TransparenciaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/transparencia")
@RequiredArgsConstructor
@Tag(name = "Transparência", description = "Endpoints de transparência pública")
public class TransparenciaController {

    private final TransparenciaService transparenciaService;

    @GetMapping("/contratos")
    @Operation(summary = "Listar contratos", description = "Retorna contratos do município")
    public ResponseEntity<List<ContratoResponse>> contratos(
            @RequestParam(defaultValue = "11111111-0000-0000-0000-000000000001") UUID municipioId) {
        return ResponseEntity.ok(transparenciaService.findContratos(municipioId));
    }

    @GetMapping("/despesas")
    @Operation(summary = "Listar despesas", description = "Retorna despesas do município")
    public ResponseEntity<List<DespesaResponse>> despesas(
            @RequestParam(defaultValue = "11111111-0000-0000-0000-000000000001") UUID municipioId) {
        return ResponseEntity.ok(transparenciaService.findDespesas(municipioId));
    }

    @GetMapping("/receitas")
    @Operation(summary = "Listar receitas", description = "Retorna receitas do município")
    public ResponseEntity<List<ReceitaResponse>> receitas(
            @RequestParam(defaultValue = "11111111-0000-0000-0000-000000000001") UUID municipioId) {
        return ResponseEntity.ok(transparenciaService.findReceitas(municipioId));
    }
}
