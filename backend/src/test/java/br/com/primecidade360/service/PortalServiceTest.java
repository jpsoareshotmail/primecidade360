package br.com.primecidade360.service;

import br.com.primecidade360.config.CidadeInstalada;
import br.com.primecidade360.dto.NoticiaRequest;
import br.com.primecidade360.dto.PortalRequest;
import br.com.primecidade360.entity.*;
import br.com.primecidade360.repository.*;
import br.com.primecidade360.security.AcessoMunicipio;
import br.com.primecidade360.security.UsuarioAutenticado;
import org.junit.jupiter.api.*;
import org.mockito.ArgumentCaptor;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class PortalServiceTest {

    private final Municipio a = Municipio.builder().id(UUID.randomUUID()).nome("Mairiporã").estado("SP").build();
    private final Municipio b = Municipio.builder().id(UUID.randomUUID()).nome("São José d'Oeste").estado("SP").build();

    private final MunicipioRepository municipios = mock(MunicipioRepository.class);
    private final PortalConteudoRepository conteudos = mock(PortalConteudoRepository.class);
    private final PortalImagemRepository imagens = mock(PortalImagemRepository.class);
    private final NoticiaRepository noticias = mock(NoticiaRepository.class);
    private final NoticiaImagemRepository fotos = mock(NoticiaImagemRepository.class);
    private final CidadeInstalada cidade = mock(CidadeInstalada.class);
    private final AcessoMunicipio acesso = new AcessoMunicipio(cidade);
    private final PortalService portal = new PortalService(municipios, conteudos, imagens, acesso, cidade, mock(MedicaoImovelRepository.class));
    private final NoticiaService noticiaService = new NoticiaService(noticias, municipios, acesso, fotos, cidade);

    @BeforeEach
    void logarNaCidadeA() {
        when(cidade.eh(a.getId())).thenReturn(true);
        when(cidade.getId()).thenReturn(a.getId());
        var u = new UsuarioAutenticado(Usuario.builder().id(UUID.randomUUID()).email("u@a.br").senhaHash("x")
                .perfil(Usuario.Perfil.ADMIN).municipio(a).build());
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(u, null, u.getAuthorities()));
        when(municipios.findById(a.getId())).thenReturn(Optional.of(a));
        when(municipios.getReferenceById(a.getId())).thenReturn(a);
        when(noticias.save(any())).thenAnswer(i -> i.getArgument(0));
    }

    @AfterEach
    void sair() {
        SecurityContextHolder.clearContext();
    }

    private static NoticiaRequest noticia(boolean publicado) {
        return new NoticiaRequest(" Título ", " ", "Texto", "Geral", publicado, null);
    }

    @Test
    void salvaSempreNoMunicipioDaContaLogada() {
        portal.salvar(new PortalRequest(" Bem-vindo ", " ", null, null, null, null, null, null, null, "", null, null, null));
        ArgumentCaptor<PortalConteudo> salvo = ArgumentCaptor.forClass(PortalConteudo.class);
        verify(conteudos).saveAndFlush(salvo.capture());
        assertEquals(a.getId(), salvo.getValue().getMunicipioId());
        assertEquals("Bem-vindo", salvo.getValue().getTitulo());
        assertNull(salvo.getValue().getMensagem());
        assertNull(salvo.getValue().getInstagram());
    }

    @Test
    void semLoginNaoEdita() {
        SecurityContextHolder.clearContext();
        assertThrows(AccessDeniedException.class, portal::meu);
        assertThrows(AccessDeniedException.class, () -> noticiaService.criar(noticia(true)));
    }

    @Test
    void noticiaDeOutraPrefeituraNaoEAlteradaNemExcluida() {
        Noticia deB = Noticia.builder().id(UUID.randomUUID()).municipio(b).titulo("original").build();
        when(noticias.findById(deB.getId())).thenReturn(Optional.of(deB));
        assertThrows(AccessDeniedException.class, () -> noticiaService.alterar(deB.getId(), noticia(true)));
        assertThrows(AccessDeniedException.class, () -> noticiaService.excluir(deB.getId()));
        assertEquals("original", deB.getTitulo());
        verify(noticias, never()).delete(any());
    }

    @Test
    void dataDaNoticiaEADaPrimeiraPublicacao() {
        assertNull(noticiaService.criar(noticia(false)).getDataPublicacao());
        assertNotNull(noticiaService.criar(noticia(true)).getDataPublicacao());
        LocalDateTime antiga = LocalDateTime.of(2026, 1, 2, 3, 4);
        Noticia n = Noticia.builder().id(UUID.randomUUID()).municipio(a).dataPublicacao(antiga).build();
        when(noticias.findById(n.getId())).thenReturn(Optional.of(n));
        assertEquals(antiga, noticiaService.alterar(n.getId(), noticia(true)).getDataPublicacao());
    }

    @Test
    void soAceitaImagemDeVerdade() {
        for (String falso : List.of("%PDF-1.7", "<svg onload=alert(1)>", "")) {
            var arquivo = new MockMultipartFile("arquivo", "brasao.png", "image/png", falso.getBytes());
            assertThrows(ResponseStatusException.class, () -> portal.salvarImagem(PortalImagem.Tipo.BRASAO, arquivo));
        }
        byte[] png = {(byte) 0x89, 0x50, 0x4E, 0x47, 1};
        portal.salvarImagem(PortalImagem.Tipo.BRASAO, new MockMultipartFile("arquivo", png));
        ArgumentCaptor<PortalImagem> salvo = ArgumentCaptor.forClass(PortalImagem.class);
        verify(imagens).saveAndFlush(salvo.capture());
        assertEquals("image/png", salvo.getValue().getFormato());
        assertEquals(a.getId(), salvo.getValue().getMunicipioId());
    }

    @Test
    void fotoDeRascunhoOuDeOutraCidadeNaoSaiParaOPublico() {
        byte[] png = {(byte) 0x89, 0x50, 0x4E, 0x47, 1};
        for (Noticia n : List.of(Noticia.builder().id(UUID.randomUUID()).municipio(a).publicado(false).build(),
                Noticia.builder().id(UUID.randomUUID()).municipio(b).publicado(true).build())) {
            when(noticias.findById(n.getId())).thenReturn(Optional.of(n));
            when(fotos.findById(n.getId())).thenReturn(Optional.of(new NoticiaImagem(n.getId(), "image/png", png)));
            assertThrows(NaoEncontradoException.class, () -> noticiaService.imagem(n.getId()));
        }
        Noticia deB = Noticia.builder().id(UUID.randomUUID()).municipio(b).build();
        when(noticias.findById(deB.getId())).thenReturn(Optional.of(deB));
        assertThrows(AccessDeniedException.class, () -> noticiaService.salvarImagem(deB.getId(), new MockMultipartFile("arquivo", png)));
        assertThrows(AccessDeniedException.class, () -> noticiaService.removerImagem(deB.getId()));
        verify(fotos, never()).save(any());
        verify(fotos, never()).deleteById(any());
    }

    @Test
    void visitanteVeACidadeDesteAmbiente() {
        SecurityContextHolder.clearContext();
        assertEquals("Mairiporã", portal.publico().nome());
        assertEquals(a.getId(), portal.publico().municipioId());
    }
}
