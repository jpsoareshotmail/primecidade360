package br.com.primecidade360.controller;

import br.com.primecidade360.dto.NoticiaResponse;
import br.com.primecidade360.service.NoticiaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/noticias")
@RequiredArgsConstructor
@Tag(name = "Notícias", description = "Endpoints de notícias municipais")
public class NoticiaController {

    private final NoticiaService noticiaService;

    @GetMapping
    @Operation(summary = "Listar notícias", description = "Retorna notícias publicadas do município")
    public ResponseEntity<List<NoticiaResponse>> listar(
            @RequestParam(defaultValue = "11111111-0000-0000-0000-000000000001") UUID municipioId) {
        return ResponseEntity.ok(noticiaService.findPublicadas(municipioId));
    }
}
