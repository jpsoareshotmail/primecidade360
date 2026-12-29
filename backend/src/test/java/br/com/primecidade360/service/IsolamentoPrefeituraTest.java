package br.com.primecidade360.service;

import br.com.primecidade360.config.CidadeInstalada;
import br.com.primecidade360.dto.*;
import br.com.primecidade360.entity.*;
import br.com.primecidade360.repository.*;
import br.com.primecidade360.security.AcessoMunicipio;
import br.com.primecidade360.security.UsuarioAutenticado;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.function.Executable;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/** Usuário da cidade A tentando usar IDs de registros da cidade B. */
class IsolamentoPrefeituraTest {

    private final Municipio a = Municipio.builder().id(UUID.randomUUID()).nome("A").build();
    private final Municipio b = Municipio.builder().id(UUID.randomUUID()).nome("B").build();
    private final UUID id = UUID.randomUUID();

    private final CidadeInstalada cidade = mock(CidadeInstalada.class);
    private final AcessoMunicipio acesso = new AcessoMunicipio(cidade);
    private final MunicipioRepository municipios = mock(MunicipioRepository.class);
    private final MunicipeRepository municipes = mock(MunicipeRepository.class);
    private final EmpresaRepository empresas = mock(EmpresaRepository.class);
    private final ImovelRepository imoveis = mock(ImovelRepository.class);
    private final ImpostoEmpresaRepository impostosPj = mock(ImpostoEmpresaRepository.class);
    private final ImpostoMunicipeRepository impostosPf = mock(ImpostoMunicipeRepository.class);
    private final ReceitaRepository receitas = mock(ReceitaRepository.class);
    private final RegistroModuloRepository registros = mock(RegistroModuloRepository.class);

    private final MunicipeService municipeService = new MunicipeService(municipes, municipios, acesso);
    private final EmpresaService empresaService = new EmpresaService(empresas, municipios, municipes, acesso);
    private final ImovelService imovelService = new ImovelService(imoveis, municipios, municipes, empresas, acesso);
    private final ImpostoEmpresaService impostoPjService = new ImpostoEmpresaService(impostosPj, empresas, acesso);
    private final ImpostoMunicipeService impostoPfService = new ImpostoMunicipeService(impostosPf, municipes, acesso);
    private final ReceitaService receitaService = new ReceitaService(receitas, municipios, acesso);
    private final RegistroModuloService registroService = new RegistroModuloService(registros, acesso);
    private final BoletoService boletoService =
            new BoletoService(impostosPf, impostosPj, mock(JavaMailSender.class), acesso);

    @BeforeEach
    void logarNaCidadeA() {
        when(cidade.eh(a.getId())).thenReturn(true);
        var usuario = new UsuarioAutenticado(Usuario.builder().id(UUID.randomUUID()).email("admin@a.gov.br").senhaHash("x")
                .perfil(Usuario.Perfil.ADMIN).municipio(a).build());
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(usuario, null, usuario.getAuthorities()));

        Empresa empresaB = Empresa.builder().id(id).municipio(b).build();
        Municipe municipeB = Municipe.builder().id(id).municipio(b).build();
        when(municipes.findById(id)).thenReturn(Optional.of(municipeB));
        when(empresas.findById(id)).thenReturn(Optional.of(empresaB));
        when(imoveis.findById(id)).thenReturn(Optional.of(Imovel.builder().id(id).municipio(b).inscricao("1").build()));
        when(impostosPj.findById(id)).thenReturn(Optional.of(
                ImpostoEmpresa.builder().id(id).empresa(empresaB).municipio(b).status("PENDENTE").build()));
        when(impostosPf.findById(id)).thenReturn(Optional.of(
                ImpostoMunicipe.builder().id(id).municipe(municipeB).municipio(b).build()));
        when(receitas.findById(id)).thenReturn(Optional.of(Receita.builder().id(id).municipio(b).build()));
        when(registros.findById(id)).thenReturn(Optional.of(RegistroModulo.builder().id(id).municipioId(b.getId()).build()));
    }

    @AfterEach
    void sair() {
        SecurityContextHolder.clearContext();
    }

    private void negado(Executable... acoes) {
        for (int i = 0; i < acoes.length; i++) {
            assertThrows(AccessDeniedException.class, acoes[i], "ação " + i);
        }
    }

    @Test
    void naoLeRegistrosDaOutraPrefeitura() {
        negado(() -> municipeService.buscar(id), () -> empresaService.buscar(id), () -> imovelService.buscar(id),
                () -> impostoPjService.listar(id, "", 0, 10), () -> impostoPjService.stats(id),
                () -> impostoPfService.listar(id, "", 0, 10), () -> impostoPfService.stats(id),
                () -> boletoService.gerarBoleto(id, "PF"), () -> boletoService.gerarBoleto(id, "PJ"),
                () -> municipeService.exportarCsv(b.getId()), () -> empresaService.exportarCsv(b.getId()),
                () -> imovelService.exportarCsv(b.getId()));
    }

    @Test
    void naoAlteraNemApagaRegistrosDaOutraPrefeitura() {
        negado(() -> municipeService.atualizar(id, new MunicipeRequest()), () -> municipeService.remover(id),
                () -> empresaService.atualizar(id, new EmpresaRequest()), () -> empresaService.remover(id),
                () -> imovelService.atualizar(id, new ImovelRequest()), () -> imovelService.remover(id),
                () -> impostoPjService.atualizar(id, new ImpostoEmpresaRequest()), () -> impostoPjService.remover(id),
                () -> impostoPjService.registrarPagamento(id, new ImpostoPagamentoRequest()),
                () -> impostoPjService.cancelar(id),
                () -> receitaService.atualizar(id, new ReceitaRequest()), () -> receitaService.remover(id),
                () -> registroService.atualizar(id, new RegistroModuloRequest()), () -> registroService.remover(id));
        verify(municipes, never()).delete(any());
        verify(empresas, never()).delete(any());
        verify(receitas, never()).save(any());
    }

    @Test
    void naoCriaRegistrosNaOutraPrefeitura() {
        MunicipeRequest municipe = new MunicipeRequest();
        municipe.setMunicipioId(b.getId());
        ImpostoEmpresaRequest imposto = new ImpostoEmpresaRequest();
        imposto.setEmpresaId(id);
        RegistroModuloRequest registro = new RegistroModuloRequest();
        registro.setMunicipioId(b.getId());
        negado(() -> municipeService.criar(municipe), () -> impostoPjService.criar(imposto),
                () -> registroService.criar(registro));
    }

    @Test
    void naoVinculaMunicipeDaOutraPrefeituraNaPropriaEmpresa() {
        when(municipios.findById(a.getId())).thenReturn(Optional.of(a));
        EmpresaRequest req = new EmpresaRequest();
        req.setMunicipioId(a.getId());
        req.setMunicipeId(id);
        negado(() -> empresaService.criar(req));
    }

    @Test
    void acessaRegistrosDaPropriaPrefeitura() {
        UUID meu = UUID.randomUUID();
        when(municipes.findById(meu)).thenReturn(Optional.of(Municipe.builder().id(meu).municipio(a).nome("Ana").build()));
        assertEquals("Ana", municipeService.buscar(meu).getNome());
    }
}
