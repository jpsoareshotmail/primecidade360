package br.com.primecidade360.service;

import br.com.primecidade360.config.CidadeInstalada;
import br.com.primecidade360.dto.ImpostoMunicipeResponse;
import br.com.primecidade360.entity.*;
import br.com.primecidade360.repository.*;
import br.com.primecidade360.security.AcessoMunicipio;
import br.com.primecidade360.security.UsuarioAutenticado;
import org.junit.jupiter.api.*;
import org.springframework.data.domain.PageImpl;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class CidadaoServiceTest {

    private final CidadaoRepository cidadaos = mock(CidadaoRepository.class);
    private final MunicipeRepository municipes = mock(MunicipeRepository.class);
    private final ImpostoMunicipeService impostos = mock(ImpostoMunicipeService.class);
    private final CidadeInstalada cidade = mock(CidadeInstalada.class);
    private final CidadaoService service = new CidadaoService(cidadaos, municipes, mock(ImovelRepository.class), impostos,
            mock(CodigoSenhaRepository.class), new AcessoMunicipio(cidade));
    private final UUID a = UUID.randomUUID();
    private final Usuario ana = Usuario.builder().id(UUID.randomUUID()).nome("Ana").email("ana@a.br").senhaHash("x")
            .perfil(Usuario.Perfil.CIDADAO).municipio(Municipio.builder().id(a).build()).ativo(true).build();
    private final Cidadao conta = Cidadao.builder().usuarioId(ana.getId()).usuario(ana).municipioId(a).cpf("52998224725")
            .dataNascimento(LocalDate.of(1990, 1, 1)).confirmadoEm(LocalDateTime.now()).build();
    private final Municipe registro = Municipe.builder().id(UUID.randomUUID()).nome("Ana").build();

    @BeforeEach
    void entrar() {
        when(cidade.eh(a)).thenReturn(true);
        when(cidadaos.findById(ana.getId())).thenReturn(Optional.of(conta));
        when(cidadaos.saveAndFlush(any())).thenAnswer(i -> i.getArgument(0));
        when(municipes.findByMunicipioIdAndCpf(a, "529.982.247-25")).thenReturn(Optional.of(registro));
        when(impostos.listar(eq(registro.getId()), any(), anyInt(), anyInt())).thenReturn(new PageImpl<>(List.of(
                ImpostoMunicipeResponse.builder().tipo("IPTU").observacao("nota interna").build())));
        var u = new UsuarioAutenticado(ana);
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(u, null, u.getAuthorities()));
    }

    @AfterEach
    void sair() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void semIdentidadeConfirmadaNaoMostraDadosDoCpf() {
        assertThrows(ResponseStatusException.class, service::impostos);
        assertThrows(ResponseStatusException.class, service::imoveis);
        assertFalse(service.conta().temCadastro(), "não revela se o CPF tem registro");
        verifyNoInteractions(impostos);
    }

    @Test
    void confirmadaMostraOsProprioImpostosSemAnotacaoInterna() {
        conta.setVerificadoEm(LocalDateTime.now());
        assertEquals(1, service.impostos().size());
        assertNull(service.impostos().get(0).getObservacao());
    }

    @Test
    void umCpfSoTemUmaContaConfirmada() {
        when(cidadaos.existsByMunicipioIdAndCpfAndVerificadoEmIsNotNullAndUsuarioIdNot(a, "52998224725", ana.getId())).thenReturn(true);
        assertThrows(ConflitoException.class, () -> service.verificar(ana.getId()));
        assertNull(conta.getVerificadoEm());
    }

    @Test
    void prefeituraNaoMexeEmContaDeOutraCidade() {
        UUID id = UUID.randomUUID();
        when(cidadaos.findById(id)).thenReturn(Optional.of(Cidadao.builder().usuarioId(id).municipioId(UUID.randomUUID()).build()));
        assertThrows(AccessDeniedException.class, () -> service.verificar(id));
        assertThrows(AccessDeniedException.class, () -> service.mudarAcesso(id, false));
    }
}
