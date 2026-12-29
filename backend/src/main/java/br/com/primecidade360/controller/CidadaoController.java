package br.com.primecidade360.controller;

import br.com.primecidade360.dto.*;
import br.com.primecidade360.service.CidadaoService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Área do cidadão. Não recebe CPF nem id: usa sempre os da conta logada. */
@RestController
@RequestMapping("/api/v1/cidadao")
@RequiredArgsConstructor
public class CidadaoController {

    public record Telefone(@Size(max = 30, message = "Telefone muito longo") String telefone) {}

    private final CidadaoService service;

    @GetMapping
    public ContaCidadaoResponse conta() {
        return service.conta();
    }

    @PutMapping("/telefone")
    public ContaCidadaoResponse mudarTelefone(@Valid @RequestBody Telefone dados) {
        return service.mudarTelefone(dados.telefone());
    }

    @GetMapping("/impostos")
    public List<ImpostoMunicipeResponse> impostos() {
        return service.impostos();
    }

    @GetMapping("/imoveis")
    public List<ImovelCidadaoResponse> imoveis() {
        return service.imoveis();
    }
}
