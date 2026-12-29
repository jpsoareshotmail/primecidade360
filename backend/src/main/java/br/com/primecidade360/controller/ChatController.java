package br.com.primecidade360.controller;

import br.com.primecidade360.dto.ChatMensagemRequest;
import br.com.primecidade360.dto.ChatMensagemResponse;
import br.com.primecidade360.repository.ChatMensagemRepository;
import br.com.primecidade360.security.LimiteDeUso;
import br.com.primecidade360.service.ChatService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/** Chat: /cidadao/chat é do cidadão logado; /conversas é da equipe. */
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService service;
    private final LimiteDeUso limite;

    @GetMapping("/cidadao/chat")
    public List<ChatMensagemResponse> minha() {
        return service.minha();
    }

    @GetMapping("/cidadao/chat/novas")
    public long minhasNovas() {
        return service.minhasNovas();
    }

    @PostMapping("/cidadao/chat")
    @ResponseStatus(HttpStatus.CREATED)
    public void perguntar(@Valid @RequestBody ChatMensagemRequest dados, HttpServletRequest req) {
        limite.exigir("chat", req, 60);
        service.perguntar(dados.texto());
    }

    @GetMapping("/conversas")
    public Page<ChatMensagemRepository.Resumo> conversas(@RequestParam(required = false) String busca, @RequestParam(defaultValue = "0") int page) {
        return service.conversas(busca, page);
    }

    @GetMapping("/conversas/novas")
    public long conversasComNovas() {
        return service.conversasComNovas();
    }

    @GetMapping("/conversas/{cidadaoId}")
    public List<ChatMensagemResponse> abrir(@PathVariable UUID cidadaoId) {
        return service.abrir(cidadaoId);
    }

    @PostMapping("/conversas/{cidadaoId}")
    @ResponseStatus(HttpStatus.CREATED)
    public void responder(@PathVariable UUID cidadaoId, @Valid @RequestBody ChatMensagemRequest dados) {
        service.responder(cidadaoId, dados.texto());
    }
}
