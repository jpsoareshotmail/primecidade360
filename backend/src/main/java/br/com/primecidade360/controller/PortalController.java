package br.com.primecidade360.controller;

import br.com.primecidade360.dto.PortalItemResponse;
import br.com.primecidade360.dto.PortalResponse;
import br.com.primecidade360.entity.PortalImagem;
import br.com.primecidade360.service.PortalItemService;
import br.com.primecidade360.service.PortalService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.util.List;

/** Página pública da prefeitura. */
@RestController
@RequestMapping("/api/v1/portal")
@RequiredArgsConstructor
public class PortalController {

    private final PortalService service;
    private final PortalItemService itens;

    @GetMapping
    public PortalResponse ver() {
        return service.publico();
    }

    @GetMapping("/itens")
    public List<PortalItemResponse> itens() {
        return itens.publicos();
    }

    @GetMapping("/imagens/{tipo}")
    public ResponseEntity<byte[]> imagem(@PathVariable PortalImagem.Tipo tipo) {
        PortalImagem imagem = service.imagem(tipo);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(imagem.getFormato()))
                .cacheControl(CacheControl.maxAge(Duration.ofDays(30)).cachePublic())
                .body(imagem.getConteudo());
    }
}
