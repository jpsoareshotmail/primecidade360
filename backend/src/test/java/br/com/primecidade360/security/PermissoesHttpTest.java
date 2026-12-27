package br.com.primecidade360.security;

import br.com.primecidade360.config.CorsConfig;
import br.com.primecidade360.config.SecurityConfig;
import br.com.primecidade360.controller.*;
import br.com.primecidade360.entity.Municipio;
import br.com.primecidade360.entity.Usuario;
import br.com.primecidade360.entity.Usuario.Perfil;
import br.com.primecidade360.repository.UsuarioRepository;
import br.com.primecidade360.service.*;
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

import java.util.UUID;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {MunicipeController.class, ImpostoEmpresaController.class, UsuarioController.class,
        DashboardController.class, NotificacaoController.class, TransparenciaController.class})
@Import({SecurityConfig.class, CorsConfig.class, JwtService.class, UserDetailsServiceImpl.class, AcessoMunicipio.class})
@TestPropertySource(properties = {"DB_PASSWORD=x", "MAIL_PASS=x", "APP_BASE_URL=https://cidade.exemplo.br",
        "JWT_SECRET=chave-usada-somente-nos-testes-automatizados-0123456789"})
class PermissoesHttpTest {

    private static final UUID CIDADE_A = UUID.randomUUID();
    private static final UUID CIDADE_B = UUID.randomUUID();

    @Autowired MockMvc mvc;
    @MockBean MunicipeService municipeService;
    @MockBean ImpostoEmpresaService impostoEmpresaService;
    @MockBean UsuarioService usuarioService;
    @MockBean UsuarioRepository usuarioRepository;
    @MockBean DashboardService dashboardService;
    @MockBean IndicadorService indicadorService;
    @MockBean NotificacaoService notificacaoService;
    @MockBean TransparenciaService transparenciaService;

    private static RequestPostProcessor logado(Perfil perfil) {
        return user(new UsuarioAutenticado(Usuario.builder().email("u@a.gov.br").senhaHash("x").perfil(perfil)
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
        mvc.perform(options("/api/v1/denuncias").header("Origin", "https://cidade.exemplo.br")
                .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isOk());
        mvc.perform(options("/api/v1/denuncias").header("Origin", "http://localhost:5173")
                .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isForbidden());
    }

    @Test
    void visitanteAcessaTransparencia() throws Exception {
        mvc.perform(get("/api/v1/transparencia/contratos").param("municipioId", CIDADE_B.toString()))
                .andExpect(status().isOk());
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
}
