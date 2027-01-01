package br.com.primecidade360.security;

import br.com.primecidade360.config.CidadeInstalada;
import br.com.primecidade360.config.CorsConfig;
import br.com.primecidade360.config.SecurityConfig;
import br.com.primecidade360.controller.*;
import br.com.primecidade360.entity.Municipio;
import br.com.primecidade360.entity.Usuario;
import br.com.primecidade360.entity.Usuario.Perfil;
import br.com.primecidade360.repository.UsuarioRepository;
import br.com.primecidade360.service.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;

import java.util.List;
import java.util.UUID;

import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {MunicipeController.class, ImpostoEmpresaController.class, UsuarioController.class,
        DashboardController.class, NotificacaoController.class, TransparenciaController.class,
        AtendimentoController.class, SetorController.class, PortalController.class, ConteudoController.class,
        CidadaoController.class, ContasCidadaoController.class, AssistenteController.class, AuthController.class, ChatController.class, PerfilController.class, MedicaoController.class, MapaPublicoController.class})
@Import({SecurityConfig.class, CorsConfig.class, JwtService.class, UserDetailsServiceImpl.class, AcessoMunicipio.class,
        LimiteDeUso.class})
@TestPropertySource(properties = {"DB_PASSWORD=x", "MAIL_PASS=x", "APP_BASE_URL=https://cidade.exemplo.br",
        "JWT_SECRET=chave-usada-somente-nos-testes-automatizados-0123456789"})
class PermissoesHttpTest {

    private static final UUID CIDADE_A = UUID.randomUUID();
    private static final UUID CIDADE_B = UUID.randomUUID();

    @Autowired MockMvc mvc;
    @MockBean CidadeInstalada cidade;
    @MockBean MunicipeService municipeService;
    @MockBean ImpostoEmpresaService impostoEmpresaService;
    @MockBean UsuarioService usuarioService;
    @MockBean UsuarioRepository usuarioRepository;
    @MockBean DashboardService dashboardService;
    @MockBean IndicadorService indicadorService;
    @MockBean NotificacaoService notificacaoService;
    @MockBean TransparenciaService transparenciaService;
    @MockBean AtendimentoService atendimentoService;
    @MockBean SetorService setorService;
    @MockBean PortalService portalService;
    @MockBean NoticiaService noticiaService;
    @MockBean PortalItemService portalItemService;
    @MockBean CidadaoService cidadaoService;
    @MockBean AuthService authService;
    @MockBean ChatService chatService;
    @MockBean MedicaoService medicaoService;
    @MockBean ConstrucaoService construcaoService;
    @Autowired RequestMappingHandlerMapping rotas;
    @MockBean ContaService contaService;
    @MockBean AssistenteService assistenteService;

    @BeforeEach
    void ambienteDaCidadeA() {
        when(cidade.eh(CIDADE_A)).thenReturn(true);
    }

    private static RequestPostProcessor logado(Perfil perfil) {
        return user(new UsuarioAutenticado(Usuario.builder().id(UUID.randomUUID()).email("u@a.gov.br").senhaHash("x").perfil(perfil)
                .municipio(Municipio.builder().id(CIDADE_A).build()).build()));
    }

    @ParameterizedTest
    @ValueSource(strings = {"/api/v1/municipes", "/api/v1/municipes/exportar-csv", "/api/v1/dashboard/summary",
            "/api/v1/notificacoes", "/api/v1/transparencia/contratos"})
    void adminNaoAcessaOutraPrefeitura(String rota) throws Exception {
        mvc.perform(get(rota).param("municipioId", CIDADE_B.toString()).with(logado(Perfil.ADMIN)))
                .andExpect(status().isForbidden());
    }

    @Test
    void municipioRepetidoNaoBurlaAChecagem() throws Exception {
        mvc.perform(get("/api/v1/municipes").param("municipioId", CIDADE_A.toString(), CIDADE_B.toString())
                .with(logado(Perfil.ADMIN))).andExpect(status().isForbidden());
    }

    @ParameterizedTest
    @ValueSource(strings = {"/api/v1/municipes", "/api/v1/dashboard/summary", "/api/v1/notificacoes"})
    void visitanteNaoAcessaDadosInternos(String rota) throws Exception {
        mvc.perform(get(rota).param("municipioId", CIDADE_A.toString())).andExpect(status().isUnauthorized());
    }

    @Test
    void apiSoAceitaOEnderecoConfigurado() throws Exception {
        mvc.perform(options("/api/v1/atendimentos").header("Origin", "https://cidade.exemplo.br")
                .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isOk());
        mvc.perform(options("/api/v1/atendimentos").header("Origin", "http://localhost:5173")
                .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isForbidden());
    }

    @Test
    void visitanteConsultaProtocoloMasNaoVeAFila() throws Exception {
        String fila = "/api/v1/atendimentos";
        mvc.perform(get(fila + "/consulta/PRO-2026-000001")).andExpect(status().isOk());
        mvc.perform(get(fila).param("municipioId", CIDADE_A.toString())).andExpect(status().isUnauthorized());
        mvc.perform(get(fila + "/" + UUID.randomUUID())).andExpect(status().isUnauthorized());
        mvc.perform(get(fila + "/meus")).andExpect(status().isUnauthorized());
        mvc.perform(multipart(fila + "/" + UUID.randomUUID() + "/andamentos")).andExpect(status().isUnauthorized());
    }

    @ParameterizedTest
    @EnumSource(value = Perfil.class, names = {"CIDADAO", "VEREADOR"})
    void pedidosComDadosPessoaisSoParaAEquipe(Perfil perfil) throws Exception {
        mvc.perform(get("/api/v1/atendimentos").param("municipioId", CIDADE_A.toString()).with(logado(perfil)))
                .andExpect(status().isForbidden());
        mvc.perform(get("/api/v1/atendimentos/" + UUID.randomUUID() + "/anexos/" + UUID.randomUUID()).with(logado(perfil)))
                .andExpect(status().isForbidden());
        mvc.perform(multipart("/api/v1/atendimentos/" + UUID.randomUUID() + "/andamentos").with(logado(perfil)))
                .andExpect(status().isForbidden());
    }

    @Test
    void filaDeOutraPrefeituraEBloqueada() throws Exception {
        for (String rota : new String[]{"/api/v1/atendimentos", "/api/v1/atendimentos/resumo", "/api/v1/setores"}) {
            mvc.perform(get(rota).param("municipioId", CIDADE_B.toString()).with(logado(Perfil.ADMIN)))
                    .andExpect(status().isForbidden());
        }
    }

    @Test
    void soAdministradorMudaSetores() throws Exception {
        mvc.perform(delete("/api/v1/setores/" + UUID.randomUUID()).with(logado(Perfil.SERVIDOR))).andExpect(status().isForbidden());
        mvc.perform(delete("/api/v1/setores/" + UUID.randomUUID()).with(logado(Perfil.ADMIN))).andExpect(status().isNoContent());
    }

    @ParameterizedTest
    @EnumSource(Perfil.class)
    void soAdministradorEditaOSiteDaCidade(Perfil perfil) throws Exception {
        var esperado = perfil.isAdminTier() ? status().is2xxSuccessful() : status().isForbidden();
        mvc.perform(get("/api/v1/conteudo").with(logado(perfil))).andExpect(esperado);
        mvc.perform(put("/api/v1/conteudo").contentType("application/json").content("{}").with(logado(perfil))).andExpect(esperado);
        mvc.perform(delete("/api/v1/conteudo/noticias/" + UUID.randomUUID()).with(logado(perfil))).andExpect(esperado);
        mvc.perform(delete("/api/v1/conteudo/itens/" + UUID.randomUUID()).with(logado(perfil))).andExpect(esperado);
    }

    @Test
    void visitanteVeOSiteMasNaoEdita() throws Exception {
        mvc.perform(get("/api/v1/portal")).andExpect(status().isOk());
        mvc.perform(get("/api/v1/portal/itens")).andExpect(status().isOk());
        mvc.perform(get("/api/v1/conteudo/itens")).andExpect(status().isUnauthorized());
        mvc.perform(put("/api/v1/conteudo").contentType("application/json").content("{}")).andExpect(status().isUnauthorized());
    }

    @ParameterizedTest
    @ValueSource(strings = {"javascript:alert(1)", "http://x.br", "instagram.com/x"})
    void linkInseguroNaoEPublicado(String link) throws Exception {
        mvc.perform(put("/api/v1/conteudo").contentType("application/json").content("{\"instagram\":\"" + link + "\"}")
                .with(logado(Perfil.ADMIN))).andExpect(status().isBadRequest());
    }

    @Test
    void visitanteSoVeATransparenciaDaCidadeDesteAmbiente() throws Exception {
        String rota = "/api/v1/transparencia/contratos";
        mvc.perform(get(rota).param("municipioId", CIDADE_A.toString())).andExpect(status().isOk());
        mvc.perform(get(rota).param("municipioId", CIDADE_B.toString())).andExpect(status().isForbidden());
    }

    @Test
    void naoExisteMaisCadastroAberto() throws Exception {
        for (String rota : new String[]{"/api/v1/auth/cadastro", "/api/v1/contato"}) {
            mvc.perform(post(rota).contentType("application/json").content("{}")).andExpect(status().is4xxClientError());
        }
    }

    @ParameterizedTest
    @EnumSource(Perfil.class)
    void leituraDeMunicipesEhNegadaSomenteAoCidadao(Perfil perfil) throws Exception {
        mvc.perform(get("/api/v1/municipes").param("municipioId", CIDADE_A.toString()).with(logado(perfil)))
                .andExpect(perfil == Perfil.CIDADAO ? status().isForbidden() : status().isOk());
    }

    @ParameterizedTest
    @EnumSource(Perfil.class)
    void perfisDeConsultaNaoAlteramDados(Perfil perfil) throws Exception {
        mvc.perform(delete("/api/v1/municipes/" + UUID.randomUUID()).with(logado(perfil)))
                .andExpect(perfil.isSomenteLeitura() ? status().isForbidden() : status().isNoContent());
        mvc.perform(post("/api/v1/impostos-empresa/" + UUID.randomUUID() + "/cancelar").with(logado(perfil)))
                .andExpect(perfil.isSomenteLeitura() ? status().isForbidden() : status().isOk());
    }

    @ParameterizedTest
    @EnumSource(value = Perfil.class, names = {"GESTOR", "SERVIDOR", "VEREADOR", "CIDADAO"})
    void somenteAdministradoresGerenciamEquipe(Perfil perfil) throws Exception {
        mvc.perform(get("/api/v1/usuarios").with(logado(perfil))).andExpect(status().isForbidden());
    }

    @ParameterizedTest
    @EnumSource(Perfil.class)
    void areaDoCidadaoSoParaCidadao(Perfil perfil) throws Exception {
        var esperado = perfil == Perfil.CIDADAO ? status().isOk() : status().isForbidden();
        for (String rota : new String[]{"/api/v1/cidadao", "/api/v1/cidadao/impostos", "/api/v1/cidadao/imoveis", "/api/v1/cidadao/chat", "/api/v1/cidadao/avisos-imoveis"}) {
            mvc.perform(get(rota).with(logado(perfil))).andExpect(esperado);
            mvc.perform(get(rota)).andExpect(status().isUnauthorized());
        }
    }

    @ParameterizedTest
    @EnumSource(Perfil.class)
    void contasDeCidadaosNaoAbremParaQuemSoConsulta(Perfil perfil) throws Exception {
        var esperado = perfil.isSomenteLeitura() ? status().isForbidden() : status().isOk();
        mvc.perform(get("/api/v1/contas-cidadao").with(logado(perfil))).andExpect(esperado);
        mvc.perform(post("/api/v1/contas-cidadao/" + UUID.randomUUID() + "/verificacao").with(logado(perfil))).andExpect(esperado);
        mvc.perform(get("/api/v1/contas-cidadao")).andExpect(status().isUnauthorized());
    }

    @Test
    void cadastroExigeAceiteETemLimitePorEndereco() throws Exception {
        String dados = "{\"nome\":\"Ana\",\"cpf\":\"529.982.247-25\",\"dataNascimento\":\"1990-01-01\",\"email\":\"a@a.br\",\"aceite\":%s}";
        mvc.perform(post("/api/v1/auth/cidadao").contentType("application/json").content(dados.formatted("false")))
                .andExpect(status().isBadRequest());
        for (int i = 0; i < 20; i++) {
            // O visitante inventa o começo do cabeçalho; vale o último endereço, que o servidor web acrescenta
            mvc.perform(post("/api/v1/auth/cidadao").contentType("application/json").content(dados.formatted("true"))
                    .header("X-Forwarded-For", "10.0.0." + i + ", 200.1.1.1")).andExpect(status().isAccepted());
        }
        mvc.perform(post("/api/v1/auth/cidadao").contentType("application/json").content(dados.formatted("true"))
                .header("X-Forwarded-For", "10.0.0.99, 200.1.1.1")).andExpect(status().isTooManyRequests());
        mvc.perform(post("/api/v1/auth/cidadao").contentType("application/json").content(dados.formatted("true"))
                .header("X-Forwarded-For", "200.1.1.2")).andExpect(status().isAccepted());
    }

    @ParameterizedTest
    @EnumSource(Perfil.class)
    void conversasSoParaQuemAtende(Perfil perfil) throws Exception {
        mvc.perform(get("/api/v1/conversas/novas").with(logado(perfil)))
                .andExpect(perfil.isSomenteLeitura() ? status().isForbidden() : status().isOk());
    }

    @ParameterizedTest
    @EnumSource(Perfil.class)
    void medicoesSoParaAEquipeESoAdministradorAvisaEMudaOCadastro(Perfil perfil) throws Exception {
        String uma = "/api/v1/medicoes/" + UUID.randomUUID();
        var equipe = perfil.isSomenteLeitura() ? status().isForbidden() : status().isOk();
        mvc.perform(get("/api/v1/medicoes").with(logado(perfil))).andExpect(equipe);
        mvc.perform(get(uma).with(logado(perfil))).andExpect(equipe);
        mvc.perform(get("/api/v1/medicoes/construcoes/resumo").with(logado(perfil))).andExpect(equipe);
        mvc.perform(multipart(uma + "/vistoria").param("areaConstruida", "10").param("pavimentos", "1").param("observacao", "x")
                .with(logado(perfil))).andExpect(equipe);
        var admin = perfil.isAdminTier() ? status().isOk() : status().isForbidden();
        mvc.perform(post(uma + "/notificacao").contentType("application/json").content("{\"dias\":30}").with(logado(perfil))).andExpect(admin);
        for (String acao : new String[]{"/aplicacao", "/descarte"}) {
            mvc.perform(post(uma + acao).contentType("application/json").content("{}").with(logado(perfil))).andExpect(admin);
        }
        mvc.perform(get("/api/v1/medicoes/mapa")).andExpect(status().isUnauthorized());
    }

    @Test
    void mapaAbertoNaoLiberaAsMedicoes() throws Exception {
        String vista = "?sul=-24&oeste=-47&norte=-23&leste=-46";
        for (String rota : new String[]{"/cidades", "/3528502/resumo", "/3528502/construcoes" + vista}) {
            mvc.perform(get("/api/v1/mapa" + rota)).andExpect(status().isOk());
        }
        for (String rota : new String[]{"", "/resumo", "/construcoes/resumo", "/construcoes" + vista, "/mapa" + vista}) {
            mvc.perform(get("/api/v1/medicoes" + rota)).andExpect(status().isUnauthorized());
        }
    }

    /** O cidadão só grava na própria conta, nos pedidos e no chat. Vale para toda rota nova destes controllers. */
    @ParameterizedTest
    @EnumSource(value = Perfil.class, names = "CIDADAO", mode = EnumSource.Mode.EXCLUDE)
    void todaAEquipeTrocaAPropriaSenha(Perfil perfil) throws Exception {
        mvc.perform(put("/api/v1/perfil/senha").with(logado(perfil)).contentType("application/json")
                .content("{\"atual\":\"a\",\"nova\":\"b\"}")).andExpect(status().isNoContent());
        mvc.perform(put("/api/v1/perfil/senha").contentType("application/json").content("{}")).andExpect(status().isUnauthorized());
    }

    @Test
    void cidadaoNaoGravaNadaNaAdministracao() throws Exception {
        List<String> permitidas = List.of("/api/v1/cidadao", "/api/v1/auth", "/api/v1/assistente", "/api/v1/atendimentos/consulta");
        int conferidas = 0;
        for (var rota : rotas.getHandlerMethods().keySet()) {
            for (var metodo : rota.getMethodsCondition().getMethods()) {
                for (String caminho : rota.getPatternValues()) {
                    boolean liberada = permitidas.stream().anyMatch(p -> caminho.equals(p) || caminho.startsWith(p + "/"))
                            || caminho.equals("/api/v1/atendimentos");
                    if (metodo.name().equals("GET") || liberada || !caminho.startsWith("/api/")) continue;
                    String endereco = caminho.replaceAll("\\{[^}]+}", UUID.randomUUID().toString());
                    mvc.perform(request(metodo.asHttpMethod(), endereco).with(logado(Perfil.CIDADAO))).andExpect(status().isForbidden());
                    conferidas++;
                }
            }
        }
        org.junit.jupiter.api.Assertions.assertTrue(conferidas > 20, "rotas conferidas: " + conferidas);
    }
}
