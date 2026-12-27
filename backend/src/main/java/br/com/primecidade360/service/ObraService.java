package br.com.primecidade360.service;

import br.com.primecidade360.dto.ObraRequest;
import br.com.primecidade360.dto.ObraResponse;
import br.com.primecidade360.entity.Bairro;
import br.com.primecidade360.entity.Municipio;
import br.com.primecidade360.entity.Obra;
import br.com.primecidade360.repository.BairroRepository;
import br.com.primecidade360.repository.MunicipioRepository;
import br.com.primecidade360.repository.ObraRepository;
import br.com.primecidade360.security.AcessoMunicipio;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ObraService {

    private final ObraRepository obraRepository;
    private final MunicipioRepository municipioRepository;
    private final BairroRepository bairroRepository;
    private final AcessoMunicipio acesso;

    public List<ObraResponse> findByMunicipio(UUID municipioId) {
        return obraRepository.findByMunicipioIdWithBairro(municipioId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<ObraResponse> findByMunicipioAndStatus(UUID municipioId, Obra.StatusObra status) {
        return obraRepository.findByMunicipioIdAndStatusOrderByCriadoEmDesc(municipioId, status).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public ObraResponse findById(UUID id) {
        Obra obra = obraRepository.findById(id)
                .orElseThrow(() -> new NaoEncontradoException("Obra não encontrada"));
        acesso.exigirSeAutenticado(obra.getMunicipio().getId());
        return toResponse(obra);
    }

    public List<ObraResponse> findTop5(UUID municipioId) {
        return obraRepository.findTop5ByMunicipioId(municipioId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public ObraResponse create(ObraRequest request) {
        acesso.exigir(request.getMunicipioId());
        Municipio municipio = municipioRepository.findById(request.getMunicipioId())
                .orElseThrow(() -> new NaoEncontradoException("Município não encontrado"));

        Bairro bairro = null;
        if (request.getBairroId() != null) {
            bairro = bairroRepository.findById(request.getBairroId()).orElse(null);
        }

        Obra obra = Obra.builder()
                .municipio(municipio)
                .bairro(bairro)
                .titulo(request.getTitulo())
                .descricao(request.getDescricao())
                .categoria(request.getCategoria())
                .valorContrato(request.getValorContrato())
                .dataInicio(request.getDataInicio())
                .dataPrevistaFim(request.getDataPrevistaFim())
                .status(request.getStatus() != null ? request.getStatus() : Obra.StatusObra.PLANEJADA)
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .responsavel(request.getResponsavel())
                .build();

        return toResponse(obraRepository.save(obra));
    }

    private ObraResponse toResponse(Obra obra) {
        return ObraResponse.builder()
                .id(obra.getId())
                .titulo(obra.getTitulo())
                .descricao(obra.getDescricao())
                .categoria(obra.getCategoria())
                .valorContrato(obra.getValorContrato())
                .valorExecutado(obra.getValorExecutado())
                .percentualExecucao(obra.getPercentualExecucao())
                .dataInicio(obra.getDataInicio())
                .dataPrevistaFim(obra.getDataPrevistaFim())
                .dataConclusao(obra.getDataConclusao())
                .status(obra.getStatus())
                .latitude(obra.getLatitude())
                .longitude(obra.getLongitude())
                .responsavel(obra.getResponsavel())
                .bairroNome(obra.getBairro() != null ? obra.getBairro().getNome() : null)
                .bairroId(obra.getBairro() != null ? obra.getBairro().getId() : null)
                .criadoEm(obra.getCriadoEm())
                .build();
    }
}
