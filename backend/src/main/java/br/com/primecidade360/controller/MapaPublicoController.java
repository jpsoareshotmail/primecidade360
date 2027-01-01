package br.com.primecidade360.controller;

import br.com.primecidade360.dto.CidadeMapeadaResponse;
import br.com.primecidade360.dto.ConstrucoesResumoResponse;
import br.com.primecidade360.dto.ConstrucoesVistaResponse;
import br.com.primecidade360.dto.FiltroConstrucoes;
import br.com.primecidade360.service.ConstrucaoService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Mapa aberto, sem login, de qualquer cidade carregada. Só os contornos que já são públicos:
 * nada do cadastro de imóveis, dos proprietários ou das medições passa por aqui.
 */
@RestController
@RequestMapping("/api/v1/mapa")
@RequiredArgsConstructor
public class MapaPublicoController {

    private final ConstrucaoService service;

    @GetMapping("/cidades")
    public List<CidadeMapeadaResponse> cidades() {
        return service.cidades();
    }

    @GetMapping("/{ibge}/resumo")
    public ConstrucoesResumoResponse resumo(@PathVariable String ibge) {
        return service.resumoPublico(ibge);
    }

    @GetMapping("/{ibge}/construcoes")
    public ConstrucoesVistaResponse construcoes(@PathVariable String ibge, @RequestParam double sul, @RequestParam double oeste,
                                                @RequestParam double norte, @RequestParam double leste, FiltroConstrucoes filtro) {
        return service.vistaPublica(ibge, sul, oeste, norte, leste, filtro);
    }
}
