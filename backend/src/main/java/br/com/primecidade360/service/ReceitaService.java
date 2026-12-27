package br.com.primecidade360.service;

import br.com.primecidade360.dto.ReceitaRequest;
import br.com.primecidade360.dto.ReceitaResponse;
import br.com.primecidade360.entity.Municipio;
import br.com.primecidade360.entity.Receita;
import br.com.primecidade360.repository.MunicipioRepository;
import br.com.primecidade360.repository.ReceitaRepository;
import br.com.primecidade360.security.AcessoMunicipio;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ReceitaService {

    private final ReceitaRepository receitaRepository;
    private final MunicipioRepository municipioRepository;
    private final AcessoMunicipio acesso;

    @Transactional(readOnly = true)
    public Page<ReceitaResponse> listar(UUID municipioId, String search, String categoria, int page, int size) {
        acesso.exigir(municipioId);
        return receitaRepository.search(
                municipioId,
                search == null ? "" : search,
                categoria == null ? "" : categoria,
                PageRequest.of(page, size)
        ).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> stats(UUID municipioId, int ano) {
        acesso.exigir(municipioId);
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("total", receitaRepository.countByMunicipioId(municipioId));
        map.put("somaAno", receitaRepository.sumByMunicipioAndAno(municipioId, ano));
        return map;
    }

    @Transactional
    public ReceitaResponse criar(ReceitaRequest req) {
        acesso.exigir(req.getMunicipioId());
        Municipio municipio = municipioRepository.findById(req.getMunicipioId())
                .orElseThrow(() -> new IllegalArgumentException("Municipio nao encontrado: " + req.getMunicipioId()));

        Receita receita = Receita.builder()
                .municipio(municipio)
                .descricao(req.getDescricao())
                .categoria(req.getCategoria())
                .valor(req.getValor())
                .dataReceita(req.getDataReceita())
                .fonte(req.getFonte())
                .build();

        return toResponse(receitaRepository.save(receita));
    }

    @Transactional
    public ReceitaResponse atualizar(UUID id, ReceitaRequest req) {
        Receita receita = receitaRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Receita nao encontrada: " + id));
        acesso.exigir(receita.getMunicipio());

        if (req.getMunicipioId() != null && !req.getMunicipioId().equals(receita.getMunicipio().getId())) {
            acesso.exigir(req.getMunicipioId());
            Municipio municipio = municipioRepository.findById(req.getMunicipioId())
                    .orElseThrow(() -> new IllegalArgumentException("Municipio nao encontrado: " + req.getMunicipioId()));
            receita.setMunicipio(municipio);
        }

        receita.setDescricao(req.getDescricao());
        receita.setCategoria(req.getCategoria());
        receita.setValor(req.getValor());
        receita.setDataReceita(req.getDataReceita());
        receita.setFonte(req.getFonte());

        return toResponse(receitaRepository.save(receita));
    }

    @Transactional
    public void remover(UUID id) {
        Receita receita = receitaRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Receita nao encontrada: " + id));
        acesso.exigir(receita.getMunicipio());
        receitaRepository.delete(receita);
    }

    private ReceitaResponse toResponse(Receita r) {
        return ReceitaResponse.builder()
                .id(r.getId())
                .descricao(r.getDescricao())
                .categoria(r.getCategoria())
                .valor(r.getValor())
                .dataReceita(r.getDataReceita())
                .fonte(r.getFonte())
                .criadoEm(r.getCriadoEm())
                .build();
    }
}
