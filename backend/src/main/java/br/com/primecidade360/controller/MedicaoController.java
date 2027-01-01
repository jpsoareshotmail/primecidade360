package br.com.primecidade360.controller;

import br.com.primecidade360.dto.*;
import br.com.primecidade360.service.ConstrucaoService;
import br.com.primecidade360.service.MedicaoService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

/** Áreas medidas por imagem aérea. Não recebe o município: usa sempre o da conta logada. */
@RestController
@RequestMapping("/api/v1/medicoes")
@RequiredArgsConstructor
public class MedicaoController {

    public record Vinculo(@NotBlank(message = "Informe a inscrição") @Size(max = 30, message = "Inscrição muito longa") String inscricao) {}

    public record Notificacao(@NotNull(message = "Informe o prazo") @Min(value = 15, message = "O prazo mínimo é de 15 dias")
                              @Max(value = 180, message = "O prazo máximo é de 180 dias") Integer dias) {}

    public record Texto(@Size(max = 2000, message = "Use até 2.000 letras") String texto) {}

    private final MedicaoService service;
    private final ConstrucaoService construcoes;

    @GetMapping
    public Page<MedicaoItemResponse> listar(@RequestParam(defaultValue = "") String grupo, @RequestParam(defaultValue = "") String busca,
                                            @RequestParam(defaultValue = "0") int page) {
        return service.listar(grupo, busca, page);
    }

    @GetMapping("/resumo")
    public MedicaoResumoResponse resumo() {
        return service.resumo();
    }

    @GetMapping("/mapa")
    public List<MedicaoMapaResponse> mapa(@RequestParam double sul, @RequestParam double oeste,
                                          @RequestParam double norte, @RequestParam double leste) {
        return service.mapa(sul, oeste, norte, leste);
    }

    /** A cidade toda, antes de comparar com o cadastro. */
    @GetMapping("/construcoes/resumo")
    public ConstrucoesResumoResponse resumoConstrucoes() {
        return construcoes.resumo();
    }

    @GetMapping("/construcoes")
    public ConstrucoesVistaResponse construcoes(@RequestParam double sul, @RequestParam double oeste,
                                                @RequestParam double norte, @RequestParam double leste, FiltroConstrucoes filtro) {
        return construcoes.vista(sul, oeste, norte, leste, filtro);
    }

    @GetMapping("/{id}")
    public MedicaoResponse ver(@PathVariable UUID id) {
        return service.ver(id);
    }

    @GetMapping("/{id}/fotos/{fotoId}")
    public ResponseEntity<byte[]> foto(@PathVariable UUID id, @PathVariable UUID fotoId) {
        return imagem(service.foto(id, fotoId));
    }

    @PutMapping("/{id}/vinculo")
    public MedicaoResponse vincular(@PathVariable UUID id, @Valid @RequestBody Vinculo dados) {
        return service.vincular(id, dados.inscricao());
    }

    @PostMapping(value = "/{id}/vistoria", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public MedicaoResponse vistoriar(@PathVariable UUID id, @Valid @ModelAttribute VistoriaRequest dados,
                                     @RequestParam(value = "fotos", required = false) List<MultipartFile> fotos) {
        return service.vistoriar(id, dados, fotos == null ? List.of() : fotos);
    }

    @PostMapping("/{id}/notificacao")
    public MedicaoResponse notificar(@PathVariable UUID id, @Valid @RequestBody Notificacao dados) {
        return service.notificar(id, dados.dias());
    }

    @PostMapping("/{id}/aplicacao")
    public MedicaoResponse aplicar(@PathVariable UUID id, @Valid @RequestBody Texto dados) {
        return service.aplicar(id, dados.texto());
    }

    @PostMapping("/{id}/descarte")
    public MedicaoResponse descartar(@PathVariable UUID id, @Valid @RequestBody Texto dados) {
        return service.descartar(id, dados.texto());
    }

    static ResponseEntity<byte[]> imagem(MedicaoService.Foto foto) {
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(foto.formato())).body(foto.conteudo());
    }
}
