package br.com.primecidade360.controller;

import br.com.primecidade360.dto.DenunciaRequest;
import br.com.primecidade360.dto.DenunciaResponse;
import br.com.primecidade360.service.DenunciaService;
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
@RequestMapping("/api/v1/denuncias")
@RequiredArgsConstructor
@Tag(name = "Denúncias", description = "Endpoints de denúncias dos cidadãos")
public class DenunciaController {

    private final DenunciaService denunciaService;

    @PostMapping
    @Operation(summary = "Registrar denúncia", description = "Registra nova denúncia de cidadão (público)")
    public ResponseEntity<DenunciaResponse> criar(@Valid @RequestBody DenunciaRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(denunciaService.create(request));
    }

    @GetMapping("/{protocolo}")
    @Operation(summary = "Acompanhar denúncia", description = "Retorna denúncia pelo protocolo (público)")
    public ResponseEntity<DenunciaResponse> buscarPorProtocolo(@PathVariable String protocolo) {
        return ResponseEntity.ok(denunciaService.findByProtocolo(protocolo));
    }

    @GetMapping
    @Operation(summary = "Listar denúncias", description = "Lista todas as denúncias (ADMIN/GESTOR)")
    public ResponseEntity<List<DenunciaResponse>> listar(
            @RequestParam(defaultValue = "11111111-0000-0000-0000-000000000001") UUID municipioId) {
        return ResponseEntity.ok(denunciaService.findByMunicipio(municipioId));
    }
}
