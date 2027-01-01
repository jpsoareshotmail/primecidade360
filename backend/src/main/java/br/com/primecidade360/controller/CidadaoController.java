package br.com.primecidade360.controller;

import br.com.primecidade360.dto.*;
import br.com.primecidade360.service.CidadaoService;
import br.com.primecidade360.service.MedicaoService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/** Área do cidadão. Não recebe CPF nem id: usa sempre os da conta logada. */
@RestController
@RequestMapping("/api/v1/cidadao")
@RequiredArgsConstructor
public class CidadaoController {

    public record Telefone(@Size(max = 30, message = "Telefone muito longo") String telefone) {}

    private final CidadaoService service;
    private final MedicaoService medicoes;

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

    /** Diferenças de área encontradas nos imóveis da pessoa. */
    @GetMapping("/avisos-imoveis")
    public List<AvisoImovelResponse> avisos() {
        return medicoes.meusAvisos();
    }

    @GetMapping("/avisos-imoveis/{id}/fotos/{fotoId}")
    public ResponseEntity<byte[]> fotoDoAviso(@PathVariable UUID id, @PathVariable UUID fotoId) {
        return MedicaoController.imagem(medicoes.minhaFoto(id, fotoId));
    }

    @PostMapping("/avisos-imoveis/{id}/aceite")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void aceitar(@PathVariable UUID id) {
        medicoes.aceitar(id);
    }

    @PostMapping("/avisos-imoveis/{id}/contestacao")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void contestar(@PathVariable UUID id, @Valid @RequestBody MedicaoController.Texto dados) {
        medicoes.contestar(id, dados.texto());
    }
}
