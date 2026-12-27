package br.com.primecidade360.service;

import br.com.primecidade360.dto.ImpostoMunicipeResponse;
import br.com.primecidade360.entity.ImpostoMunicipe;
import br.com.primecidade360.entity.Municipe;
import br.com.primecidade360.repository.ImpostoMunicipeRepository;
import br.com.primecidade360.repository.MunicipeRepository;
import br.com.primecidade360.security.AcessoMunicipio;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ImpostoMunicipeService {

    private final ImpostoMunicipeRepository repository;
    private final MunicipeRepository municipeRepository;
    private final AcessoMunicipio acesso;

    @Transactional(readOnly = true)
    public Page<ImpostoMunicipeResponse> listar(UUID municipeId, String status, int page, int size) {
        exigirMunicipe(municipeId);
        return repository.findByMunicipe(municipeId, status == null ? "" : status, LocalDate.now(), PageRequest.of(page, size))
                .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> stats(UUID municipeId) {
        exigirMunicipe(municipeId);
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("totalPago",  repository.countByMunicipeIdAndStatus(municipeId, "PAGO"));
        map.put("somaPago",   repository.sumPagoByMunicipe(municipeId));
        return map;
    }

    private void exigirMunicipe(UUID municipeId) {
        Municipe municipe = municipeRepository.findById(municipeId)
                .orElseThrow(() -> new NaoEncontradoException("Munícipe não encontrado"));
        acesso.exigir(municipe.getMunicipio());
    }

    private ImpostoMunicipeResponse toResponse(ImpostoMunicipe i) {
        String effectiveStatus = i.getStatus();
        if ("PENDENTE".equals(effectiveStatus) && i.getVencimento().isBefore(LocalDate.now())) {
            effectiveStatus = "VENCIDO";
        }
        return ImpostoMunicipeResponse.builder()
                .id(i.getId())
                .municipeId(i.getMunicipe().getId())
                .municipioId(i.getMunicipio().getId())
                .tipo(i.getTipo())
                .descricao(i.getDescricao())
                .competencia(i.getCompetencia())
                .vencimento(i.getVencimento())
                .valor(i.getValor())
                .status(effectiveStatus)
                .dataPagamento(i.getDataPagamento())
                .valorPago(i.getValorPago())
                .observacao(i.getObservacao())
                .criadoEm(i.getCriadoEm())
                .build();
    }
}
