package br.com.primecidade360.controller;

import br.com.primecidade360.dto.AndamentoRequest;
import br.com.primecidade360.dto.AtendimentoRequest;
import br.com.primecidade360.dto.AtendimentoResponse;
import br.com.primecidade360.dto.AtendimentoResumoResponse;
import br.com.primecidade360.entity.Atendimento;
import br.com.primecidade360.service.AtendimentoService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/atendimentos")
@RequiredArgsConstructor
@Tag(name = "Atendimento", description = "Protocolo digital, ouvidoria e pedidos de informação")
public class AtendimentoController {

    /** O código vai no cabeçalho para não ficar em histórico de navegador nem em log de acesso. */
    private static final String CHAVE = "X-Codigo-Acesso";

    private final AtendimentoService service;

    // ── Público ─────────────────────────────────────────────────

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public AtendimentoResponse abrir(@Valid @RequestPart("dados") AtendimentoRequest dados,
                                     @RequestPart(value = "anexos", required = false) List<MultipartFile> anexos) {
        return service.abrir(dados, anexos);
    }

    @GetMapping("/consulta/{protocolo}")
    public AtendimentoResponse consultar(@PathVariable String protocolo,
                                         @RequestHeader(value = CHAVE, required = false) String chave) {
        return service.consultar(protocolo, chave);
    }

    @PostMapping(value = "/consulta/{protocolo}/mensagens", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public AtendimentoResponse enviarMensagem(@PathVariable String protocolo,
                                              @RequestHeader(value = CHAVE, required = false) String chave,
                                              @RequestParam String texto,
                                              @RequestPart(value = "anexos", required = false) List<MultipartFile> anexos) {
        return service.enviarMensagem(protocolo, chave, texto, anexos);
    }

    @GetMapping("/consulta/{protocolo}/anexos/{anexoId}")
    public ResponseEntity<byte[]> baixarComoCidadao(@PathVariable String protocolo, @PathVariable UUID anexoId,
                                                    @RequestHeader(value = CHAVE, required = false) String chave) {
        return download(service.baixarComoCidadao(protocolo, chave, anexoId));
    }

    @GetMapping("/meus")
    public List<AtendimentoResponse> meus() {
        return service.meus();
    }

    // ── Prefeitura ──────────────────────────────────────────────

    @GetMapping
    public Page<AtendimentoResponse> listar(@RequestParam UUID municipioId,
                                            @RequestParam(required = false) Atendimento.Tipo tipo,
                                            @RequestParam(required = false) Atendimento.Status status,
                                            @RequestParam(required = false) UUID setorId,
                                            @RequestParam(required = false) String situacao,
                                            @RequestParam(required = false) String busca,
                                            @RequestParam(defaultValue = "0") int page) {
        return service.listar(municipioId, tipo, status, setorId, situacao, busca, page);
    }

    @GetMapping("/resumo")
    public AtendimentoResumoResponse resumo(@RequestParam UUID municipioId) {
        return service.resumo(municipioId);
    }

    @GetMapping("/{id}")
    public AtendimentoResponse buscar(@PathVariable UUID id) {
        return service.buscar(id);
    }

    @PostMapping(value = "/{id}/andamentos", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public AtendimentoResponse movimentar(@PathVariable UUID id, @Valid @RequestPart("dados") AndamentoRequest dados,
                                          @RequestPart(value = "anexos", required = false) List<MultipartFile> anexos) {
        return service.movimentar(id, dados, anexos);
    }

    @GetMapping("/{id}/anexos/{anexoId}")
    public ResponseEntity<byte[]> baixarComoPrefeitura(@PathVariable UUID id, @PathVariable UUID anexoId) {
        return download(service.baixarComoPrefeitura(id, anexoId));
    }

    private static ResponseEntity<byte[]> download(AtendimentoService.Arquivo arquivo) {
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(arquivo.tipo()))
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment()
                        .filename(arquivo.nome(), StandardCharsets.UTF_8).build().toString())
                .body(arquivo.conteudo());
    }
}
