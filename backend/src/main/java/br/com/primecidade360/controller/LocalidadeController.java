package br.com.primecidade360.controller;

import br.com.primecidade360.entity.MunicipioIbge;
import br.com.primecidade360.repository.EstadoRepository;
import br.com.primecidade360.repository.MunicipioIbgeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/localidades")
@RequiredArgsConstructor
public class LocalidadeController {

    private final EstadoRepository estadoRepository;
    private final MunicipioIbgeRepository municipioIbgeRepository;

    @GetMapping("/estados")
    public List<Map<String, Object>> getEstados() {
        return estadoRepository.findAllByOrderByNmUf().stream()
                .map(e -> Map.<String, Object>of(
                        "cdUf",     e.getCdUf(),
                        "siglaUf",  e.getSiglaUf(),
                        "nmUf",     e.getNmUf(),
                        "nmRegiao", e.getNmRegiao() != null ? e.getNmRegiao() : ""
                ))
                .toList();
    }

    @GetMapping("/estados/{siglaUf}/municipios")
    public ResponseEntity<List<Map<String, Object>>> getMunicipios(@PathVariable String siglaUf) {
        List<MunicipioIbge> municipios = municipioIbgeRepository.findBySiglaUfOrderByNmMun(siglaUf.toUpperCase());
        if (municipios.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        List<Map<String, Object>> result = municipios.stream()
                .map(m -> {
                    Map<String, Object> map = new java.util.LinkedHashMap<>();
                    map.put("cdMun",     m.getCdMun());
                    map.put("nmMun",     m.getNmMun());
                    map.put("siglaUf",   m.getSiglaUf());
                    map.put("populacao", m.getPopulacao());
                    return map;
                })
                .toList();
        return ResponseEntity.ok(result);
    }
}
