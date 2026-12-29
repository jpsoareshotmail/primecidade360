package br.com.primecidade360.service;

import br.com.primecidade360.config.CidadeInstalada;
import br.com.primecidade360.dto.NoticiaRequest;
import br.com.primecidade360.dto.NoticiaResponse;
import br.com.primecidade360.entity.Noticia;
import br.com.primecidade360.entity.NoticiaImagem;
import br.com.primecidade360.repository.MunicipioRepository;
import br.com.primecidade360.repository.NoticiaImagemRepository;
import br.com.primecidade360.repository.NoticiaRepository;
import br.com.primecidade360.security.AcessoMunicipio;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class NoticiaService {

    private final NoticiaRepository noticiaRepository;
    private final MunicipioRepository municipioRepository;
    private final AcessoMunicipio acesso;
    private final NoticiaImagemRepository imagens;
    private final CidadeInstalada cidade;

    public List<NoticiaResponse> findPublicadas(UUID municipioId) {
        return noticiaRepository.findByMunicipioIdAndPublicadoTrueOrderByDataPublicacaoDesc(municipioId).stream()
                .map(NoticiaService::responder).toList();
    }

    /** Publicadas e rascunhos da prefeitura logada. */
    public List<NoticiaResponse> minhas() {
        return noticiaRepository.findByMunicipioIdOrderByCriadoEmDesc(acesso.meuMunicipio()).stream()
                .map(NoticiaService::responder).toList();
    }

    @Transactional
    public NoticiaResponse criar(NoticiaRequest dados) {
        Noticia n = new Noticia();
        n.setMunicipio(municipioRepository.getReferenceById(acesso.meuMunicipio()));
        return salvar(n, dados);
    }

    @Transactional
    public NoticiaResponse alterar(UUID id, NoticiaRequest dados) {
        return salvar(minha(id), dados);
    }

    @Transactional
    public void excluir(UUID id) {
        noticiaRepository.delete(minha(id));
    }

    /** Foto de notícia publicada desta cidade: a de um rascunho não sai para o público. */
    @Transactional(readOnly = true)
    public NoticiaImagem imagem(UUID id) {
        return noticiaRepository.findById(id)
                .filter(n -> n.getPublicado() && cidade.eh(n.getMunicipio().getId()))
                .flatMap(n -> imagens.findById(id))
                .orElseThrow(() -> new NaoEncontradoException("Imagem não encontrada"));
    }

    @Transactional
    public NoticiaResponse salvarImagem(UUID id, MultipartFile arquivo) {
        Noticia n = minha(id);
        ImagemEnviada enviada = ImagemEnviada.ler(arquivo);
        imagens.save(new NoticiaImagem(id, enviada.formato(), enviada.conteudo()));
        // O "v" muda a cada envio, então a foto nova aparece na hora mesmo com cache no navegador
        n.setImagemUrl("/api/v1/noticias/" + id + "/imagem?v=" + System.currentTimeMillis());
        return responder(noticiaRepository.save(n));
    }

    @Transactional
    public NoticiaResponse removerImagem(UUID id) {
        Noticia n = minha(id);
        imagens.deleteById(id);
        n.setImagemUrl(null);
        n.setImagemCredito(null);
        return responder(noticiaRepository.save(n));
    }

    private Noticia minha(UUID id) {
        Noticia n = noticiaRepository.findById(id).orElseThrow(() -> new NaoEncontradoException("Notícia não encontrada"));
        acesso.exigir(n.getMunicipio());
        return n;
    }

    private NoticiaResponse salvar(Noticia n, NoticiaRequest dados) {
        n.setTitulo(dados.titulo().trim());
        n.setResumo(dados.resumo() == null || dados.resumo().isBlank() ? null : dados.resumo().trim());
        n.setConteudo(dados.conteudo().trim());
        n.setCategoria(dados.categoria().trim());
        n.setPublicado(dados.publicado());
        n.setImagemCredito(dados.imagemCredito() == null || dados.imagemCredito().isBlank() ? null : dados.imagemCredito().trim());
        // A data é a da primeira publicação: corrigir o texto depois não a muda
        if (dados.publicado() && n.getDataPublicacao() == null) n.setDataPublicacao(LocalDateTime.now());
        return responder(noticiaRepository.save(n));
    }

    private static NoticiaResponse responder(Noticia n) {
        return NoticiaResponse.builder()
                .id(n.getId())
                .titulo(n.getTitulo())
                .resumo(n.getResumo())
                .conteudo(n.getConteudo())
                .imagemUrl(n.getImagemUrl())
                .imagemCredito(n.getImagemCredito())
                .publicado(n.getPublicado())
                .dataPublicacao(n.getDataPublicacao())
                .categoria(n.getCategoria())
                .criadoEm(n.getCriadoEm())
                .build();
    }
}
