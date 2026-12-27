package br.com.primecidade360.service;

import br.com.primecidade360.dto.EmpresaRequest;
import br.com.primecidade360.dto.EmpresaResponse;
import br.com.primecidade360.entity.Empresa;
import br.com.primecidade360.entity.Municipe;
import br.com.primecidade360.entity.Municipio;
import br.com.primecidade360.repository.EmpresaRepository;
import br.com.primecidade360.repository.MunicipeRepository;
import br.com.primecidade360.repository.MunicipioRepository;
import br.com.primecidade360.security.AcessoMunicipio;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class EmpresaService {

    private final EmpresaRepository empresaRepository;
    private final MunicipioRepository municipioRepository;
    private final MunicipeRepository municipeRepository;
    private final AcessoMunicipio acesso;

    @Transactional(readOnly = true)
    public Page<EmpresaResponse> listar(UUID municipioId, String search, String situacao, String regime, int page, int size) {
        acesso.exigir(municipioId);
        return empresaRepository.search(
                municipioId,
                search   == null ? "" : search,
                situacao == null ? "" : situacao,
                regime   == null ? "" : regime,
                PageRequest.of(page, size)
        ).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public EmpresaResponse buscar(UUID id) {
        Empresa empresa = empresaRepository.findById(id)
                .orElseThrow(() -> new NaoEncontradoException("Empresa não encontrada"));
        acesso.exigir(empresa.getMunicipio());
        return toResponse(empresa);
    }

    @Transactional
    public EmpresaResponse criar(EmpresaRequest req) {
        acesso.exigir(req.getMunicipioId());
        Municipio municipio = municipioRepository.findById(req.getMunicipioId())
                .orElseThrow(() -> new NaoEncontradoException("Município não encontrado"));

        if (req.getCnpj() != null && !req.getCnpj().isBlank()) {
            String cnpj = normalizarCnpj(req.getCnpj());
            empresaRepository.findByMunicipioIdAndCnpj(req.getMunicipioId(), cnpj)
                    .ifPresent(e -> { throw new ConflitoException("CNPJ já cadastrado neste município"); });
        }

        return toResponse(empresaRepository.save(toEntity(req, municipio)));
    }

    @Transactional
    public EmpresaResponse atualizar(UUID id, EmpresaRequest req) {
        Empresa empresa = empresaRepository.findById(id)
                .orElseThrow(() -> new NaoEncontradoException("Empresa não encontrada"));
        acesso.exigir(empresa.getMunicipio());

        if (req.getCnpj() != null && !req.getCnpj().isBlank()) {
            String cnpj = normalizarCnpj(req.getCnpj());
            empresaRepository.findByMunicipioIdAndCnpj(empresa.getMunicipio().getId(), cnpj)
                    .filter(found -> !found.getId().equals(id))
                    .ifPresent(found -> { throw new ConflitoException("CNPJ já cadastrado neste município"); });
        }

        applyFields(req, empresa);
        return toResponse(empresaRepository.save(empresa));
    }

    @Transactional
    public void remover(UUID id) {
        empresaRepository.findById(id).ifPresent(e -> {
            acesso.exigir(e.getMunicipio());
            empresaRepository.delete(e);
        });
    }

    @Transactional(readOnly = true)
    public Map<String, Long> stats(UUID municipioId) {
        acesso.exigir(municipioId);
        Map<String, Long> map = new LinkedHashMap<>();
        map.put("total",   empresaRepository.countByMunicipioId(municipioId));
        map.put("ativas",  empresaRepository.countByMunicipioIdAndSituacao(municipioId, "Ativa"));
        map.put("mei",     empresaRepository.countByMunicipioIdAndRegimeTributario(municipioId, "MEI"));
        map.put("simples", empresaRepository.countByMunicipioIdAndRegimeTributario(municipioId, "Simples Nacional"));
        return map;
    }

    @Transactional(readOnly = true)
    public String exportarCsv(UUID municipioId) {
        acesso.exigir(municipioId);
        List<Empresa> all = empresaRepository.findAllByMunicipioId(municipioId);
        StringBuilder sb = new StringBuilder();
        sb.append("razaoSocial;nomeFantasia;cnpj;atividade;cnae;endereco;bairro;regimeTributario;issFixoMensal;situacao;dataAbertura;municipeResponsavel\n");
        for (Empresa e : all) {
            sb.append(csv(e.getRazaoSocial())).append(';')
              .append(csv(e.getNomeFantasia())).append(';')
              .append(csv(e.getCnpj())).append(';')
              .append(csv(e.getAtividade())).append(';')
              .append(csv(e.getCnae())).append(';')
              .append(csv(e.getEndereco())).append(';')
              .append(csv(e.getBairro())).append(';')
              .append(csv(e.getRegimeTributario())).append(';')
              .append(e.getIssFixoMensal() != null ? e.getIssFixoMensal().toPlainString() : "").append(';')
              .append(csv(e.getSituacao())).append(';')
              .append(e.getDataAbertura() != null ? e.getDataAbertura().toString() : "").append(';')
              .append(csv(e.getMunicipe() != null ? e.getMunicipe().getNome() : ""))
              .append('\n');
        }
        return sb.toString();
    }

    // ── Helpers ───────────────────────────────────────────────────

    private Empresa toEntity(EmpresaRequest req, Municipio municipio) {
        Empresa e = Empresa.builder().municipio(municipio).build();
        applyFields(req, e);
        return e;
    }

    private void applyFields(EmpresaRequest req, Empresa e) {
        e.setCnpj(req.getCnpj() != null && !req.getCnpj().isBlank()
                ? normalizarCnpj(req.getCnpj()) : null);
        e.setRazaoSocial(req.getRazaoSocial());
        e.setNomeFantasia(req.getNomeFantasia());
        e.setAtividade(req.getAtividade());
        e.setCnae(req.getCnae());
        e.setEndereco(req.getEndereco());
        e.setBairro(req.getBairro());
        e.setRegimeTributario(req.getRegimeTributario());
        e.setIssFixoMensal(req.getIssFixoMensal());
        e.setSituacao(req.getSituacao() != null && !req.getSituacao().isBlank()
                ? req.getSituacao() : "Ativa");
        e.setDataAbertura(req.getDataAbertura());

        if (req.getMunicipeId() != null) {
            Municipe municipe = municipeRepository.findById(req.getMunicipeId()).orElse(null);
            if (municipe != null) acesso.exigir(municipe.getMunicipio());
            e.setMunicipe(municipe);
        } else {
            e.setMunicipe(null);
        }
    }

    private EmpresaResponse toResponse(Empresa e) {
        return EmpresaResponse.builder()
                .id(e.getId())
                .municipioId(e.getMunicipio().getId())
                .municipeId(e.getMunicipe() != null ? e.getMunicipe().getId() : null)
                .municipeNome(e.getMunicipe() != null ? e.getMunicipe().getNome() : null)
                .cnpj(e.getCnpj())
                .razaoSocial(e.getRazaoSocial())
                .nomeFantasia(e.getNomeFantasia())
                .atividade(e.getAtividade())
                .cnae(e.getCnae())
                .endereco(e.getEndereco())
                .bairro(e.getBairro())
                .regimeTributario(e.getRegimeTributario())
                .issFixoMensal(e.getIssFixoMensal())
                .situacao(e.getSituacao())
                .dataAbertura(e.getDataAbertura())
                .criadoEm(e.getCriadoEm())
                .build();
    }

    private String normalizarCnpj(String cnpj) {
        String d = cnpj.replaceAll("[^0-9]", "");
        if (d.length() == 14) {
            return d.replaceAll("(\\d{2})(\\d{3})(\\d{3})(\\d{4})(\\d{2})", "$1.$2.$3/$4-$5");
        }
        return cnpj;
    }

    private String csv(String v) {
        if (v == null || v.isBlank()) return "";
        if (v.contains(";") || v.contains("\"") || v.contains("\n")) {
            return "\"" + v.replace("\"", "\"\"") + "\"";
        }
        return v;
    }
}
