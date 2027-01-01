package br.com.primecidade360.service;

import br.com.primecidade360.config.CidadeInstalada;
import br.com.primecidade360.dto.PortalRequest;
import br.com.primecidade360.dto.PortalResponse;
import br.com.primecidade360.entity.Municipio;
import br.com.primecidade360.entity.PortalConteudo;
import br.com.primecidade360.entity.PortalImagem;
import br.com.primecidade360.repository.MedicaoImovelRepository;
import br.com.primecidade360.repository.MunicipioRepository;
import br.com.primecidade360.repository.PortalConteudoRepository;
import br.com.primecidade360.repository.PortalImagemRepository;
import br.com.primecidade360.security.AcessoMunicipio;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.*;
import java.util.stream.Collectors;

/** Página pública da prefeitura deste ambiente. */
@Service
@RequiredArgsConstructor
public class PortalService {

    private final MunicipioRepository municipios;
    private final PortalConteudoRepository conteudos;
    private final PortalImagemRepository imagens;
    private final AcessoMunicipio acesso;
    private final CidadeInstalada cidade;
    private final MedicaoImovelRepository medicoes;

    @Value("${app.assistente.url:}")
    private String assistenteUrl = "";

    // ── Público ─────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public PortalResponse publico() {
        return montar(cidade());
    }

    @Transactional(readOnly = true)
    public PortalImagem imagem(PortalImagem.Tipo tipo) {
        return imagens.findByMunicipioIdAndTipo(cidade.getId(), tipo)
                .orElseThrow(() -> new NaoEncontradoException("Imagem não encontrada"));
    }

    // ── Administrador ───────────────────────────────────────────

    @Transactional(readOnly = true)
    public PortalResponse meu() {
        return montar(meuMunicipio());
    }

    @Transactional
    public PortalResponse salvar(PortalRequest r) {
        Municipio m = meuMunicipio();
        conteudos.saveAndFlush(PortalConteudo.builder().municipioId(m.getId())
                .titulo(limpar(r.titulo())).mensagem(limpar(r.mensagem())).aviso(limpar(r.aviso()))
                .sobre(limpar(r.sobre())).prefeito(limpar(r.prefeito())).endereco(limpar(r.endereco()))
                .telefone(limpar(r.telefone())).email(limpar(r.email())).horario(limpar(r.horario()))
                .instagram(limpar(r.instagram())).facebook(limpar(r.facebook()))
                .creditoCapa(limpar(r.creditoCapa())).creditoCidade(limpar(r.creditoCidade())).build());
        return montar(m);
    }

    @Transactional
    public PortalResponse salvarImagem(PortalImagem.Tipo tipo, MultipartFile arquivo) {
        Municipio m = meuMunicipio();
        ImagemEnviada enviada = ImagemEnviada.ler(arquivo);
        PortalImagem imagem = imagens.findByMunicipioIdAndTipo(m.getId(), tipo)
                .orElseGet(() -> PortalImagem.builder().municipioId(m.getId()).tipo(tipo).build());
        imagem.setFormato(enviada.formato());
        imagem.setConteudo(enviada.conteudo());
        imagem.setAtualizadoEm(LocalDateTime.now());
        imagens.saveAndFlush(imagem);
        return montar(m);
    }

    @Transactional
    public PortalResponse removerImagem(PortalImagem.Tipo tipo) {
        Municipio m = meuMunicipio();
        imagens.findByMunicipioIdAndTipo(m.getId(), tipo).ifPresent(imagens::delete);
        imagens.flush();
        return montar(m);
    }

    // ── Apoio ───────────────────────────────────────────────────

    private Municipio meuMunicipio() {
        acesso.meuMunicipio();
        return cidade();
    }

    private Municipio cidade() {
        return municipios.findById(cidade.getId())
                .orElseThrow(() -> new NaoEncontradoException("Município não encontrado"));
    }

    private PortalResponse montar(Municipio m) {
        PortalConteudo c = conteudos.findById(m.getId()).orElseGet(PortalConteudo::new);
        Map<PortalImagem.Tipo, String> urls = imagens.resumir(m.getId()).stream().collect(Collectors.toMap(
                PortalImagemRepository.Resumo::tipo, i -> url(i.tipo(), i.atualizadoEm())));
        return PortalResponse.builder()
                .municipioId(m.getId()).demonstracao(cidade.isDemonstracao()).assistente(!assistenteUrl.isBlank())
                .mapeamento(medicoes.existsByMunicipioId(m.getId())).nome(m.getNome()).estado(m.getEstado())
                .populacao(m.getPopulacao()).areaKm2(m.getAreaKm2())
                .titulo(c.getTitulo()).mensagem(c.getMensagem()).aviso(c.getAviso()).sobre(c.getSobre())
                .prefeito(c.getPrefeito()).endereco(c.getEndereco()).telefone(c.getTelefone()).email(c.getEmail())
                .horario(c.getHorario()).instagram(c.getInstagram()).facebook(c.getFacebook())
                .brasaoUrl(urls.get(PortalImagem.Tipo.BRASAO)).capaUrl(urls.get(PortalImagem.Tipo.CAPA))
                .cidadeUrl(urls.get(PortalImagem.Tipo.CIDADE)).creditoCapa(c.getCreditoCapa()).creditoCidade(c.getCreditoCidade())
                .atualizadoEm(c.getAtualizadoEm()).build();
    }

    /** O "v" muda a cada envio, então a imagem nova aparece na hora mesmo com cache no navegador. */
    private static String url(PortalImagem.Tipo tipo, LocalDateTime versao) {
        return "/api/v1/portal/imagens/" + tipo + "?v=" + versao.toInstant(ZoneOffset.UTC).toEpochMilli();
    }

    private static String limpar(String texto) {
        return texto == null || texto.isBlank() ? null : texto.trim();
    }
}
