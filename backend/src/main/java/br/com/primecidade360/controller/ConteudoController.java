package br.com.primecidade360.controller;

import br.com.primecidade360.dto.NoticiaRequest;
import br.com.primecidade360.dto.NoticiaResponse;
import br.com.primecidade360.dto.PortalItemRequest;
import br.com.primecidade360.dto.PortalItemResponse;
import br.com.primecidade360.dto.PortalRequest;
import br.com.primecidade360.dto.PortalResponse;
import br.com.primecidade360.entity.PortalImagem;
import br.com.primecidade360.service.NoticiaService;
import br.com.primecidade360.service.PortalItemService;
import br.com.primecidade360.service.PortalService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

/** Edição do site da cidade pelo administrador. Não recebe o município: usa sempre o da conta logada. */
@RestController
@RequestMapping("/api/v1/conteudo")
@RequiredArgsConstructor
public class ConteudoController {

    private final PortalService portal;
    private final NoticiaService noticias;
    private final PortalItemService itens;

    @GetMapping
    public PortalResponse ver() {
        return portal.meu();
    }

    @PutMapping
    public PortalResponse salvar(@Valid @RequestBody PortalRequest dados) {
        return portal.salvar(dados);
    }

    @PutMapping(value = "/imagens/{tipo}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public PortalResponse salvarImagem(@PathVariable PortalImagem.Tipo tipo, @RequestPart("arquivo") MultipartFile arquivo) {
        return portal.salvarImagem(tipo, arquivo);
    }

    @DeleteMapping("/imagens/{tipo}")
    public PortalResponse removerImagem(@PathVariable PortalImagem.Tipo tipo) {
        return portal.removerImagem(tipo);
    }

    @GetMapping("/noticias")
    public List<NoticiaResponse> listarNoticias() {
        return noticias.minhas();
    }

    @PostMapping("/noticias")
    @ResponseStatus(HttpStatus.CREATED)
    public NoticiaResponse criarNoticia(@Valid @RequestBody NoticiaRequest dados) {
        return noticias.criar(dados);
    }

    @PutMapping("/noticias/{id}")
    public NoticiaResponse alterarNoticia(@PathVariable UUID id, @Valid @RequestBody NoticiaRequest dados) {
        return noticias.alterar(id, dados);
    }

    @DeleteMapping("/noticias/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluirNoticia(@PathVariable UUID id) {
        noticias.excluir(id);
    }

    @PutMapping(value = "/noticias/{id}/imagem", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public NoticiaResponse salvarFoto(@PathVariable UUID id, @RequestPart("arquivo") MultipartFile arquivo) {
        return noticias.salvarImagem(id, arquivo);
    }

    @DeleteMapping("/noticias/{id}/imagem")
    public NoticiaResponse removerFoto(@PathVariable UUID id) {
        return noticias.removerImagem(id);
    }

    @GetMapping("/itens")
    public List<PortalItemResponse> listarItens() {
        return itens.meus();
    }

    @PostMapping("/itens")
    @ResponseStatus(HttpStatus.CREATED)
    public PortalItemResponse criarItem(@Valid @RequestBody PortalItemRequest dados) {
        return itens.criar(dados);
    }

    @PutMapping("/itens/{id}")
    public PortalItemResponse alterarItem(@PathVariable UUID id, @Valid @RequestBody PortalItemRequest dados) {
        return itens.alterar(id, dados);
    }

    @DeleteMapping("/itens/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluirItem(@PathVariable UUID id) {
        itens.excluir(id);
    }
}
