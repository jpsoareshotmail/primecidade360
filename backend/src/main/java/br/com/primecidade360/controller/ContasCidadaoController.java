package br.com.primecidade360.controller;

import br.com.primecidade360.dto.CidadaoResponse;
import br.com.primecidade360.service.CidadaoService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

/** Contas de cidadãos, para a prefeitura confirmar a identidade ou bloquear o acesso. */
@RestController
@RequestMapping("/api/v1/contas-cidadao")
@RequiredArgsConstructor
public class ContasCidadaoController {

    private final CidadaoService service;

    @GetMapping
    public Page<CidadaoResponse> listar(@RequestParam(required = false) String busca,
                                        @RequestParam(defaultValue = "false") boolean pendentes,
                                        @RequestParam(defaultValue = "0") int page) {
        return service.listar(busca, pendentes, page);
    }

    @PostMapping("/{id}/verificacao")
    public CidadaoResponse verificar(@PathVariable UUID id) {
        return service.verificar(id);
    }

    @DeleteMapping("/{id}/verificacao")
    public CidadaoResponse desfazerVerificacao(@PathVariable UUID id) {
        return service.desfazerVerificacao(id);
    }

    @PutMapping("/{id}/acesso")
    public CidadaoResponse mudarAcesso(@PathVariable UUID id, @RequestParam boolean ativo) {
        return service.mudarAcesso(id, ativo);
    }
}
