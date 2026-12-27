package br.com.primecidade360.service;

import br.com.primecidade360.dto.DenunciaRequest;
import br.com.primecidade360.dto.DenunciaResponse;
import br.com.primecidade360.entity.AtualizacaoDenuncia;
import br.com.primecidade360.entity.Bairro;
import br.com.primecidade360.entity.Denuncia;
import br.com.primecidade360.entity.Municipio;
import br.com.primecidade360.repository.AtualizacaoDenunciaRepository;
import br.com.primecidade360.repository.BairroRepository;
import br.com.primecidade360.repository.DenunciaRepository;
import br.com.primecidade360.repository.MunicipioRepository;
import br.com.primecidade360.security.AcessoMunicipio;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DenunciaService {

    private final DenunciaRepository denunciaRepository;
    private final AtualizacaoDenunciaRepository atualizacaoRepository;
    private final MunicipioRepository municipioRepository;
    private final BairroRepository bairroRepository;
    private final AcessoMunicipio acesso;

    public List<DenunciaResponse> findByMunicipio(UUID municipioId) {
        acesso.exigir(municipioId);
        return denunciaRepository.findByMunicipioIdOrderByCriadoEmDesc(municipioId).stream()
                .map(d -> toResponse(d, false))
                .collect(Collectors.toList());
    }

    public DenunciaResponse findByProtocolo(String protocolo) {
        Denuncia denuncia = denunciaRepository.findByProtocolo(protocolo)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Denúncia não encontrada"));
        DenunciaResponse response = toResponse(denuncia, true);
        // Consulta pública: o protocolo é adivinhável, então não expõe quem denunciou
        response.setNomeCidadao(null);
        response.setEmailCidadao(null);
        return response;
    }

    @Transactional
    public DenunciaResponse create(DenunciaRequest request) {
        Municipio municipio = municipioRepository.findById(request.getMunicipioId())
                .orElseThrow(() -> new NaoEncontradoException("Município não encontrado"));

        Bairro bairro = null;
        if (request.getBairroId() != null) {
            bairro = bairroRepository.findById(request.getBairroId()).orElse(null);
        }

        String protocolo = gerarProtocolo();

        Denuncia denuncia = Denuncia.builder()
                .municipio(municipio)
                .bairro(bairro)
                .protocolo(protocolo)
                .titulo(request.getTitulo())
                .descricao(request.getDescricao())
                .categoria(request.getCategoria())
                .status(Denuncia.StatusDenuncia.ABERTA)
                .prioridade(Denuncia.PrioridadeDenuncia.MEDIA)
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .nomeCidadao(request.getNomeCidadao())
                .emailCidadao(request.getEmailCidadao())
                .fotoUrl(request.getFotoUrl())
                .build();

        Denuncia saved = denunciaRepository.save(denuncia);

        AtualizacaoDenuncia atu = AtualizacaoDenuncia.builder()
                .denuncia(saved)
                .statusNovo(Denuncia.StatusDenuncia.ABERTA)
                .comentario("Denúncia registrada com protocolo " + protocolo)
                .build();
        atualizacaoRepository.save(atu);

        return toResponse(saved, true);
    }

    private String gerarProtocolo() {
        String ano = String.valueOf(LocalDateTime.now().getYear());
        int numero = ThreadLocalRandom.current().nextInt(10000, 99999);
        String protocolo = "DEN-" + ano + "-" + numero;
        while (denunciaRepository.findByProtocolo(protocolo).isPresent()) {
            numero = ThreadLocalRandom.current().nextInt(10000, 99999);
            protocolo = "DEN-" + ano + "-" + numero;
        }
        return protocolo;
    }

    private DenunciaResponse toResponse(Denuncia d, boolean incluirAtualizacoes) {
        List<DenunciaResponse.AtualizacaoDenunciaResponse> atualizacoes = null;
        if (incluirAtualizacoes) {
            atualizacoes = atualizacaoRepository.findByDenunciaIdOrderByCriadoEmAsc(d.getId()).stream()
                    .map(a -> DenunciaResponse.AtualizacaoDenunciaResponse.builder()
                            .id(a.getId())
                            .statusAnterior(a.getStatusAnterior())
                            .statusNovo(a.getStatusNovo())
                            .comentario(a.getComentario())
                            .criadoEm(a.getCriadoEm())
                            .build())
                    .collect(Collectors.toList());
        }

        return DenunciaResponse.builder()
                .id(d.getId())
                .protocolo(d.getProtocolo())
                .titulo(d.getTitulo())
                .descricao(d.getDescricao())
                .categoria(d.getCategoria())
                .status(d.getStatus())
                .prioridade(d.getPrioridade())
                .fotoUrl(d.getFotoUrl())
                .latitude(d.getLatitude())
                .longitude(d.getLongitude())
                .nomeCidadao(d.getNomeCidadao())
                .emailCidadao(d.getEmailCidadao())
                .bairroNome(d.getBairro() != null ? d.getBairro().getNome() : null)
                .bairroId(d.getBairro() != null ? d.getBairro().getId() : null)
                .criadoEm(d.getCriadoEm())
                .atualizadoEm(d.getAtualizadoEm())
                .atualizacoes(atualizacoes)
                .build();
    }
}
