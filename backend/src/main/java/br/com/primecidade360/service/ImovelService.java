package br.com.primecidade360.service;

import br.com.primecidade360.dto.ImovelRequest;
import br.com.primecidade360.dto.ImovelResponse;
import br.com.primecidade360.entity.Empresa;
import br.com.primecidade360.entity.Imovel;
import br.com.primecidade360.entity.Municipe;
import br.com.primecidade360.entity.Municipio;
import br.com.primecidade360.repository.EmpresaRepository;
import br.com.primecidade360.repository.ImovelRepository;
import br.com.primecidade360.repository.MunicipeRepository;
import br.com.primecidade360.repository.MunicipioRepository;
import br.com.primecidade360.security.AcessoMunicipio;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ImovelService {

    private final ImovelRepository imovelRepository;
    private final MunicipioRepository municipioRepository;
    private final MunicipeRepository municipeRepository;
    private final EmpresaRepository empresaRepository;
    private final AcessoMunicipio acesso;

    @Transactional(readOnly = true)
    public Page<ImovelResponse> listar(UUID municipioId, String search, String tipo, String situacao, int page, int size) {
        acesso.exigir(municipioId);
        return imovelRepository.search(
                municipioId,
                search   == null ? "" : search,
                tipo     == null ? "" : tipo,
                situacao == null ? "" : situacao,
                PageRequest.of(page, size)
        ).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public ImovelResponse buscar(UUID id) {
        Imovel imovel = imovelRepository.findById(id)
                .orElseThrow(() -> new NaoEncontradoException("Imóvel não encontrado"));
        acesso.exigir(imovel.getMunicipio());
        return toResponse(imovel);
    }

    @Transactional
    public ImovelResponse criar(ImovelRequest req) {
        acesso.exigir(req.getMunicipioId());
        Municipio municipio = municipioRepository.findById(req.getMunicipioId())
                .orElseThrow(() -> new NaoEncontradoException("Município não encontrado"));

        String inscricao = resolverInscricao(req.getInscricao(), req.getMunicipioId(), municipio.getNome());
        imovelRepository.findByInscricao(inscricao)
                .ifPresent(e -> { throw new ConflitoException("Inscrição já cadastrada: " + inscricao); });

        Imovel imovel = Imovel.builder().municipio(municipio).inscricao(inscricao).build();
        applyFields(req, imovel);
        return toResponse(imovelRepository.save(imovel));
    }

    @Transactional
    public ImovelResponse atualizar(UUID id, ImovelRequest req) {
        Imovel imovel = imovelRepository.findById(id)
                .orElseThrow(() -> new NaoEncontradoException("Imóvel não encontrado"));
        acesso.exigir(imovel.getMunicipio());

        String inscricao = req.getInscricao() != null && !req.getInscricao().isBlank()
                ? req.getInscricao() : imovel.getInscricao();
        if (!inscricao.equals(imovel.getInscricao())) {
            imovelRepository.findByInscricao(inscricao)
                    .ifPresent(e -> { throw new ConflitoException("Inscrição já cadastrada: " + inscricao); });
            imovel.setInscricao(inscricao);
        }

        applyFields(req, imovel);
        return toResponse(imovelRepository.save(imovel));
    }

    @Transactional
    public void remover(UUID id) {
        imovelRepository.findById(id).ifPresent(e -> {
            acesso.exigir(e.getMunicipio());
            imovelRepository.delete(e);
        });
    }

    @Transactional(readOnly = true)
    public Map<String, Object> stats(UUID municipioId) {
        acesso.exigir(municipioId);
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("total",        imovelRepository.countByMunicipioId(municipioId));
        map.put("residencial",  imovelRepository.countByMunicipioIdAndTipo(municipioId, "Residencial"));
        map.put("comercial",    imovelRepository.countByMunicipioIdAndTipo(municipioId, "Comercial"));
        map.put("rural",        imovelRepository.countByMunicipioIdAndTipo(municipioId, "Rural"));
        map.put("industrial",   imovelRepository.countByMunicipioIdAndTipo(municipioId, "Industrial"));
        map.put("iptuAnualTotal", imovelRepository.sumIptuAnualByMunicipioId(municipioId));
        return map;
    }

    @Transactional(readOnly = true)
    public String exportarCsv(UUID municipioId) {
        acesso.exigir(municipioId);
        List<Imovel> all = imovelRepository.findAllByMunicipioId(municipioId);
        StringBuilder sb = new StringBuilder();
        sb.append("inscricao;tipo;logradouro;numero;complemento;bairro;areaTerrreno;areaConstruida;valorVenal;aliquotaIptu;iptuAnual;taxaIluminacao;situacao;proprietario;cpfCnpj\n");
        for (Imovel i : all) {
            String proprietario = "";
            String cpfCnpj = "";
            if (i.getMunicipe() != null) { proprietario = i.getMunicipe().getNome(); cpfCnpj = nvl(i.getMunicipe().getCpf()); }
            else if (i.getEmpresa() != null) { proprietario = i.getEmpresa().getRazaoSocial(); cpfCnpj = nvl(i.getEmpresa().getCnpj()); }

            sb.append(csv(i.getInscricao())).append(';')
              .append(csv(i.getTipo())).append(';')
              .append(csv(i.getLogradouro())).append(';')
              .append(csv(i.getNumero())).append(';')
              .append(csv(i.getComplemento())).append(';')
              .append(csv(i.getBairro())).append(';')
              .append(i.getAreaTerrreno() != null ? i.getAreaTerrreno().toPlainString() : "").append(';')
              .append(i.getAreaConstruida() != null ? i.getAreaConstruida().toPlainString() : "").append(';')
              .append(i.getValorVenal() != null ? i.getValorVenal().toPlainString() : "").append(';')
              .append(i.getAliquotaIptu() != null ? i.getAliquotaIptu().toPlainString() : "").append(';')
              .append(i.getIptuAnual() != null ? i.getIptuAnual().toPlainString() : "").append(';')
              .append(i.getTaxaIluminacao() != null ? i.getTaxaIluminacao().toPlainString() : "").append(';')
              .append(csv(i.getSituacao())).append(';')
              .append(csv(proprietario)).append(';')
              .append(csv(cpfCnpj))
              .append('\n');
        }
        return sb.toString();
    }

    // ── Helpers ───────────────────────────────────────────────────

    private void applyFields(ImovelRequest req, Imovel imovel) {
        imovel.setTipo(req.getTipo() != null && !req.getTipo().isBlank() ? req.getTipo() : "Residencial");
        imovel.setLogradouro(req.getLogradouro());
        imovel.setNumero(req.getNumero());
        imovel.setComplemento(req.getComplemento());
        imovel.setBairro(req.getBairro());
        imovel.setAreaTerrreno(req.getAreaTerrreno());
        imovel.setAreaConstruida(req.getAreaConstruida());
        imovel.setValorVenal(req.getValorVenal());

        BigDecimal aliquota = req.getAliquotaIptu() != null
                ? req.getAliquotaIptu() : new BigDecimal("0.0050");
        imovel.setAliquotaIptu(aliquota);

        if (req.getIptuAnual() != null) {
            imovel.setIptuAnual(req.getIptuAnual());
        } else if (req.getValorVenal() != null) {
            imovel.setIptuAnual(req.getValorVenal().multiply(aliquota).setScale(2, RoundingMode.HALF_UP));
        }

        imovel.setTaxaIluminacao(req.getTaxaIluminacao());
        imovel.setSituacao(req.getSituacao() != null && !req.getSituacao().isBlank() ? req.getSituacao() : "Regular");

        // Proprietário: municipe ou empresa (mutuamente exclusivo)
        if (req.getMunicipeId() != null) {
            Municipe municipe = municipeRepository.findById(req.getMunicipeId()).orElse(null);
            if (municipe != null) acesso.exigir(municipe.getMunicipio());
            imovel.setMunicipe(municipe);
            imovel.setEmpresa(null);
        } else if (req.getEmpresaId() != null) {
            Empresa empresa = empresaRepository.findById(req.getEmpresaId()).orElse(null);
            if (empresa != null) acesso.exigir(empresa.getMunicipio());
            imovel.setEmpresa(empresa);
            imovel.setMunicipe(null);
        } else {
            imovel.setMunicipe(null);
            imovel.setEmpresa(null);
        }
    }

    private ImovelResponse toResponse(Imovel i) {
        Municipe m = i.getMunicipe();
        Empresa e = i.getEmpresa();
        return ImovelResponse.builder()
                .id(i.getId())
                .municipioId(i.getMunicipio().getId())
                .municipeId(m != null ? m.getId() : null)
                .municipeNome(m != null ? m.getNome() : null)
                .municipeCpf(m != null ? m.getCpf() : null)
                .empresaId(e != null ? e.getId() : null)
                .empresaRazaoSocial(e != null ? e.getRazaoSocial() : null)
                .empresaCnpj(e != null ? e.getCnpj() : null)
                .inscricao(i.getInscricao())
                .tipo(i.getTipo())
                .logradouro(i.getLogradouro())
                .numero(i.getNumero())
                .complemento(i.getComplemento())
                .bairro(i.getBairro())
                .areaTerrreno(i.getAreaTerrreno())
                .areaConstruida(i.getAreaConstruida())
                .valorVenal(i.getValorVenal())
                .aliquotaIptu(i.getAliquotaIptu())
                .iptuAnual(i.getIptuAnual())
                .taxaIluminacao(i.getTaxaIluminacao())
                .situacao(i.getSituacao())
                .criadoEm(i.getCriadoEm())
                .build();
    }

    private String resolverInscricao(String inscricao, UUID municipioId, String nomemunicipio) {
        if (inscricao != null && !inscricao.isBlank()) return inscricao.trim().toUpperCase();
        // Auto-generate: PREFIX-NNNNN
        String prefix = nomemunicipio.substring(0, Math.min(3, nomemunicipio.length())).toUpperCase();
        String maxOpt = imovelRepository.findMaxInscricaoByPrefix(municipioId, prefix).orElse(null);
        int next = 1;
        if (maxOpt != null) {
            try {
                String[] parts = maxOpt.split("-");
                next = Integer.parseInt(parts[parts.length - 1]) + 1;
            } catch (Exception ignored) {}
        }
        return String.format("%s-%05d", prefix, next);
    }

    private String nvl(String v) { return v != null ? v : ""; }

    private String csv(String v) {
        if (v == null || v.isBlank()) return "";
        if (v.contains(";") || v.contains("\"") || v.contains("\n")) return "\"" + v.replace("\"", "\"\"") + "\"";
        return v;
    }
}
