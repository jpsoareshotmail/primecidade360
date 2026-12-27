package br.com.primecidade360.controller;

import br.com.primecidade360.service.SetorService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/setores")
@RequiredArgsConstructor
public class SetorController {

    private final SetorService service;

    public record NovoSetor(@NotBlank(message = "Nome do setor é obrigatório")
                            @Size(max = 100, message = "Nome do setor muito longo") String nome) {}

    @GetMapping
    public List<SetorService.SetorDto> listar(@RequestParam UUID municipioId) {
        return service.listar(municipioId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public void criar(@RequestParam UUID municipioId, @Valid @RequestBody NovoSetor setor) {
        service.criar(municipioId, setor.nome());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void desativar(@PathVariable UUID id) {
        service.desativar(id);
    }
}
