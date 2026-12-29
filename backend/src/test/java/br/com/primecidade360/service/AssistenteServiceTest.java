package br.com.primecidade360.service;

import br.com.primecidade360.config.CidadeInstalada;
import br.com.primecidade360.dto.*;
import br.com.primecidade360.dto.AssistenteRequest.Mensagem;
import br.com.primecidade360.entity.PortalItem.Tipo;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AssistenteServiceTest {

    private final PortalService portal = mock(PortalService.class);
    private final PortalItemService itens = mock(PortalItemService.class);
    private final AssistenteService service = new AssistenteService(portal, itens, mock(ObraService.class), mock(CidadeInstalada.class), new ObjectMapper());

    private static PortalItemResponse fone(String grupo, String nome, String numero) {
        return new PortalItemResponse(UUID.randomUUID(), Tipo.TELEFONE, nome, grupo, null, null, numero, null, null, null);
    }

    @BeforeEach
    void preparar() {
        when(portal.publico()).thenReturn(PortalResponse.builder().nome("Mairiporã").estado("SP").build());
        when(itens.publicos()).thenReturn(List.of(fone("Emergência", "SAMU", "192"), fone("Assistência social", "CRAS Centro", "1111"),
                fone("Saúde", "UBS Jardim", "2222"), fone("Educação", "Escola X", "3333")));
    }

    @Test
    void mandaOsTelefonesQueCombinamComAPergunta() {
        String cras = service.contexto("Qual o telefone do CRAS?");
        assertTrue(cras.contains("Mairiporã - SP") && cras.contains("1111") && cras.contains("192"));
        assertFalse(cras.contains("2222") || cras.contains("3333"));
        assertTrue(service.contexto("onde ficam os postos de vacinação").contains("2222"));
    }

    @Test
    void alternaQuemFalaEGuardaSoOFimDaConversa() {
        List<Mensagem> conversa = new ArrayList<>();
        for (int i = 0; i < 21; i++) conversa.add(new Mensagem(i % 2 == 0, "m" + i));
        List<Map<String, String>> enviado = service.montar(conversa);
        assertEquals(11, enviado.size());
        for (int i = 0; i < enviado.size(); i++) assertEquals(i % 2 == 0 ? "user" : "assistant", enviado.get(i).get("role"));
        assertEquals("m20", enviado.get(10).get("content"));
    }

    @Test
    void cpfNaoSaiDaPrefeitura() {
        var enviado = service.montar(List.of(new Mensagem(true, "meu cpf 529.982.247-25 ou 52998224725, fone (11) 4419-8000")));
        assertEquals("meu cpf [CPF removido] ou [CPF removido], fone (11) 4419-8000", enviado.get(2).get("content"));
    }

    @Test
    void recusaConversaForaDeOrdemOuPerguntaLonga() {
        assertThrows(ResponseStatusException.class, () -> service.montar(List.of(new Mensagem(false, "oi"))));
        assertThrows(ResponseStatusException.class, () -> service.montar(List.of(new Mensagem(true, "a"), new Mensagem(true, "b"))));
        assertThrows(ResponseStatusException.class, () -> service.montar(List.of(new Mensagem(true, "a".repeat(2001)))));
    }
}
