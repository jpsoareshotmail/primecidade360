package br.com.primecidade360.service;

import br.com.primecidade360.config.CidadeInstalada;
import br.com.primecidade360.dto.PortalItemRequest;
import br.com.primecidade360.dto.PortalItemResponse;
import br.com.primecidade360.entity.Municipio;
import br.com.primecidade360.entity.PortalItem;
import br.com.primecidade360.entity.PortalItem.Tipo;
import br.com.primecidade360.entity.Usuario;
import br.com.primecidade360.repository.PortalItemRepository;
import br.com.primecidade360.security.AcessoMunicipio;
import br.com.primecidade360.security.UsuarioAutenticado;
import org.junit.jupiter.api.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class PortalItemServiceTest {

    private final UUID a = UUID.randomUUID();
    private final LocalDate hoje = LocalDate.now(ZoneId.of("America/Sao_Paulo"));
    private final PortalItemRepository itens = mock(PortalItemRepository.class);
    private final CidadeInstalada cidade = mock(CidadeInstalada.class);
    private final PortalItemService service = new PortalItemService(itens, new AcessoMunicipio(cidade), cidade);

    @BeforeEach
    void logarNaCidadeA() {
        when(cidade.eh(a)).thenReturn(true);
        when(cidade.getId()).thenReturn(a);
        when(itens.save(any())).thenAnswer(i -> i.getArgument(0));
        var u = new UsuarioAutenticado(Usuario.builder().id(UUID.randomUUID()).email("u@a.br").senhaHash("x")
                .perfil(Usuario.Perfil.ADMIN).municipio(Municipio.builder().id(a).build()).build());
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(u, null, u.getAuthorities()));
    }

    @AfterEach
    void sair() {
        SecurityContextHolder.clearContext();
    }

    private static PortalItemRequest pedido(Tipo tipo, String telefone, LocalDate data, String link) {
        return new PortalItemRequest(tipo, " Nome ", " ", null, null, telefone, null, data, link);
    }

    private PortalItem item(Tipo tipo, String titulo, LocalDate data) {
        return PortalItem.builder().id(UUID.randomUUID()).municipioId(a).tipo(tipo).titulo(titulo).data(data).build();
    }

    @Test
    void visitanteVeEventosDeHojeEmDianteEPublicacoesMaisNovasPrimeiro() {
        SecurityContextHolder.clearContext();
        when(itens.findByMunicipioId(a)).thenReturn(List.of(
                item(Tipo.PUBLICACAO, "antiga", hoje.minusDays(9)), item(Tipo.PUBLICACAO, "nova", hoje),
                item(Tipo.EVENTO, "depois", hoje.plusDays(5)), item(Tipo.EVENTO, "hoje", hoje),
                item(Tipo.EVENTO, "ontem", hoje.minusDays(1)), item(Tipo.TELEFONE, "b", null), item(Tipo.TELEFONE, "A", null)));
        assertEquals(List.of("hoje", "depois", "A", "b", "nova", "antiga"),
                service.publicos().stream().map(PortalItemResponse::titulo).toList());
    }

    @Test
    void telefonesDeEmergenciaVemPrimeiro() {
        List<PortalItem> lista = new ArrayList<>();
        for (String grupo : new String[]{"Assistência", null, "Prefeitura", "Emergência"}) {
            PortalItem i = item(Tipo.TELEFONE, String.valueOf(grupo), null);
            i.setGrupo(grupo);
            lista.add(i);
        }
        when(itens.findByMunicipioId(a)).thenReturn(lista);
        assertEquals(List.of("Emergência", "Prefeitura", "Assistência", "null"),
                service.meus().stream().map(PortalItemResponse::titulo).toList());
    }

    @Test
    void exigeOCampoPrincipalDeCadaTipo() {
        for (Tipo tipo : Tipo.values()) {
            assertThrows(ResponseStatusException.class, () -> service.criar(pedido(tipo, " ", null, "")));
        }
        verify(itens, never()).save(any());
        PortalItemResponse salvo = service.criar(pedido(Tipo.TELEFONE, "199", null, ""));
        assertEquals("Nome", salvo.titulo());
        assertNull(salvo.grupo());
        assertNull(salvo.link());
    }

    @Test
    void itemDeOutraPrefeituraNaoEAlteradoNemExcluido() {
        PortalItem deB = PortalItem.builder().id(UUID.randomUUID()).municipioId(UUID.randomUUID()).tipo(Tipo.TELEFONE).titulo("original").build();
        when(itens.findById(deB.getId())).thenReturn(Optional.of(deB));
        assertThrows(AccessDeniedException.class, () -> service.alterar(deB.getId(), pedido(Tipo.TELEFONE, "1", null, null)));
        assertThrows(AccessDeniedException.class, () -> service.excluir(deB.getId()));
        assertEquals("original", deB.getTitulo());
        verify(itens, never()).delete(any());
    }

    @Test
    void semLoginNaoEdita() {
        SecurityContextHolder.clearContext();
        assertThrows(AccessDeniedException.class, service::meus);
        assertThrows(AccessDeniedException.class, () -> service.criar(pedido(Tipo.TELEFONE, "1", null, null)));
    }
}
