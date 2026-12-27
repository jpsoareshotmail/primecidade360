package br.com.primecidade360.service;

import br.com.primecidade360.dto.ImpostoEmpresaRequest;
import br.com.primecidade360.dto.ImpostoEmpresaResponse;
import br.com.primecidade360.dto.ImpostoPagamentoRequest;
import br.com.primecidade360.entity.Empresa;
import br.com.primecidade360.entity.ImpostoEmpresa;
import br.com.primecidade360.repository.EmpresaRepository;
import br.com.primecidade360.repository.ImpostoEmpresaRepository;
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
public class ImpostoEmpresaService {

    private final ImpostoEmpresaRepository repository;
    private final EmpresaRepository empresaRepository;
    private final AcessoMunicipio acesso;

    @Transactional(readOnly = true)
    public Page<ImpostoEmpresaResponse> listar(UUID empresaId, String status, int page, int size) {
        exigirEmpresa(empresaId);
        return repository.findByEmpresa(empresaId, status == null ? "" : status, LocalDate.now(), PageRequest.of(page, size))
                .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> stats(UUID empresaId) {
        exigirEmpresa(empresaId);
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("totalPendente",     repository.countAVencer(empresaId, LocalDate.now()));
        map.put("totalVencido",      repository.countVencidos(empresaId, LocalDate.now()));
        map.put("totalPago",         repository.countByEmpresaIdAndStatus(empresaId, "PAGO"));
        map.put("somaPendente",      repository.sumPendenteByEmpresa(empresaId));
        map.put("somaPago",          repository.sumPagoByEmpresa(empresaId));
        return map;
    }

    @Transactional
    public ImpostoEmpresaResponse criar(ImpostoEmpresaRequest req) {
        Empresa empresa = empresaRepository.findById(req.getEmpresaId())
                .orElseThrow(() -> new NaoEncontradoException("Empresa não encontrada"));
        acesso.exigir(empresa.getMunicipio());

        ImpostoEmpresa imposto = ImpostoEmpresa.builder()
                .empresa(empresa)
                .municipio(empresa.getMunicipio())
                .tipo(req.getTipo())
                .descricao(req.getDescricao())
                .competencia(req.getCompetencia())
                .vencimento(req.getVencimento())
                .valor(req.getValor())
                .status("PENDENTE")
                .observacao(req.getObservacao())
                .build();

        return toResponse(repository.save(imposto));
    }

    @Transactional
    public ImpostoEmpresaResponse atualizar(UUID id, ImpostoEmpresaRequest req) {
        ImpostoEmpresa imposto = repository.findById(id)
                .orElseThrow(() -> new NaoEncontradoException("Lançamento não encontrado"));
        acesso.exigir(imposto.getMunicipio());

        if ("PAGO".equals(imposto.getStatus())) {
            throw new ConflitoException("Não é possível alterar um lançamento já pago");
        }

        imposto.setTipo(req.getTipo());
        imposto.setDescricao(req.getDescricao());
        imposto.setCompetencia(req.getCompetencia());
        imposto.setVencimento(req.getVencimento());
        imposto.setValor(req.getValor());
        imposto.setObservacao(req.getObservacao());

        return toResponse(repository.save(imposto));
    }

    @Transactional
    public ImpostoEmpresaResponse registrarPagamento(UUID id, ImpostoPagamentoRequest req) {
        ImpostoEmpresa imposto = repository.findById(id)
                .orElseThrow(() -> new NaoEncontradoException("Lançamento não encontrado"));
        acesso.exigir(imposto.getMunicipio());

        if ("PAGO".equals(imposto.getStatus()) || "CANCELADO".equals(imposto.getStatus())) {
            throw new ConflitoException("Este lançamento já está pago ou cancelado");
        }
        imposto.setStatus("PAGO");
        imposto.setDataPagamento(req.getDataPagamento());
        imposto.setValorPago(req.getValorPago());
        if (req.getObservacao() != null && !req.getObservacao().isBlank()) {
            imposto.setObservacao(req.getObservacao());
        }

        return toResponse(repository.save(imposto));
    }

    @Transactional
    public void cancelar(UUID id) {
        ImpostoEmpresa imposto = repository.findById(id)
                .orElseThrow(() -> new NaoEncontradoException("Lançamento não encontrado"));
        acesso.exigir(imposto.getMunicipio());
        if ("PAGO".equals(imposto.getStatus())) {
            throw new ConflitoException("Não é possível cancelar um lançamento já pago");
        }
        imposto.setStatus("CANCELADO");
        repository.save(imposto);
    }

    @Transactional
    public void remover(UUID id) {
        repository.findById(id).ifPresent(e -> {
            acesso.exigir(e.getMunicipio());
            repository.delete(e);
        });
    }

    // ── Helpers ───────────────────────────────────────────────────

    private void exigirEmpresa(UUID empresaId) {
        Empresa empresa = empresaRepository.findById(empresaId)
                .orElseThrow(() -> new NaoEncontradoException("Empresa não encontrada"));
        acesso.exigir(empresa.getMunicipio());
    }

    private ImpostoEmpresaResponse toResponse(ImpostoEmpresa i) {
        // Compute effective status: if PENDENTE and past due, report as VENCIDO
        String effectiveStatus = i.getStatus();
        if ("PENDENTE".equals(effectiveStatus) && i.getVencimento().isBefore(LocalDate.now())) {
            effectiveStatus = "VENCIDO";
        }

        return ImpostoEmpresaResponse.builder()
                .id(i.getId())
                .empresaId(i.getEmpresa().getId())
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
