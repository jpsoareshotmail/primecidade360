package br.com.primecidade360.service;

import br.com.primecidade360.dto.NoticiaResponse;
import br.com.primecidade360.repository.NoticiaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NoticiaService {

    private final NoticiaRepository noticiaRepository;

    public List<NoticiaResponse> findPublicadas(UUID municipioId) {
        return noticiaRepository.findByMunicipioIdAndPublicadoTrueOrderByDataPublicacaoDesc(municipioId).stream()
                .map(n -> NoticiaResponse.builder()
                        .id(n.getId())
                        .titulo(n.getTitulo())
                        .resumo(n.getResumo())
                        .conteudo(n.getConteudo())
                        .imagemUrl(n.getImagemUrl())
                        .publicado(n.getPublicado())
                        .dataPublicacao(n.getDataPublicacao())
                        .categoria(n.getCategoria())
                        .criadoEm(n.getCriadoEm())
                        .build())
                .collect(Collectors.toList());
    }
}
