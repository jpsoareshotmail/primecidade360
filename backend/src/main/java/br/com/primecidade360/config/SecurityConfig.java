package br.com.primecidade360.config;

import br.com.primecidade360.entity.Usuario;
import br.com.primecidade360.security.JwtAuthFilter;
import br.com.primecidade360.security.UserDetailsServiceImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import jakarta.servlet.DispatcherType;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import java.util.Arrays;
import java.util.function.Predicate;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;
    private final UserDetailsServiceImpl userDetailsService;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .cors(Customizer.withDefaults()) // usa o CorsConfig
            // Sem login ou com sessão vencida responde 401; 403 fica só para falta de permissão
            .exceptionHandling(ex -> ex.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
            .authorizeHttpRequests(auth -> auth
                // Página de erro interna: sem isto, qualquer 404 ou 500 viraria 401
                .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
                // Swagger
                .requestMatchers("/swagger-ui/**", "/swagger-ui.html", "/api-docs/**", "/v3/api-docs/**").permitAll()
                // Actuator health
                .requestMatchers("/actuator/health").permitAll()
                // Auth
                .requestMatchers("/api/v1/auth/**").permitAll()
                // Public endpoints
                .requestMatchers(HttpMethod.POST, "/api/v1/atendimentos").permitAll()
                .requestMatchers("/api/v1/atendimentos/consulta/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/noticias/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/portal", "/api/v1/portal/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/obras/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/indicadores/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/transparencia/**").permitAll()
                // Mapa das construções vistas por satélite: sem nada do cadastro
                .requestMatchers(HttpMethod.GET, "/api/v1/mapa/**").permitAll()
                // Perfil do próprio usuário: qualquer autenticado
                .requestMatchers(HttpMethod.GET, "/api/v1/perfil").authenticated()
                // A própria senha: toda a equipe, inclusive quem é só de consulta
                .requestMatchers(HttpMethod.PUT, "/api/v1/perfil/senha").hasAnyRole(perfis(p -> p != Usuario.Perfil.CIDADAO))
                // Equipe: somente administradores
                .requestMatchers("/api/v1/usuarios/**").hasAnyRole(perfis(Usuario.Perfil::isAdminTier))
                // Área do cidadão: só a conta da própria pessoa
                .requestMatchers("/api/v1/cidadao", "/api/v1/cidadao/**").hasRole(Usuario.Perfil.CIDADAO.name())
                // Contas de cidadãos: têm CPF, então quem é só de consulta não vê
                .requestMatchers("/api/v1/contas-cidadao/**").hasAnyRole(perfis(p -> !p.isSomenteLeitura()))
                .requestMatchers("/api/v1/conversas", "/api/v1/conversas/**").hasAnyRole(perfis(p -> !p.isSomenteLeitura()))
                // Áreas medidas: têm o nome do proprietário. Avisar e mudar o cadastro cabe a quem administra
                .requestMatchers(HttpMethod.POST, "/api/v1/medicoes/*/notificacao", "/api/v1/medicoes/*/aplicacao", "/api/v1/medicoes/*/descarte")
                    .hasAnyRole(perfis(Usuario.Perfil::isAdminTier))
                .requestMatchers("/api/v1/medicoes", "/api/v1/medicoes/**").hasAnyRole(perfis(p -> !p.isSomenteLeitura()))
                // Assistente do site
                .requestMatchers(HttpMethod.POST, "/api/v1/assistente").permitAll()
                // Site da cidade: o que é salvo aqui aparece na hora para o público
                .requestMatchers("/api/v1/conteudo/**").hasAnyRole(perfis(Usuario.Perfil::isAdminTier))
                // Atendimento: os pedidos têm dados pessoais, então vereador só vê os totais
                .requestMatchers(HttpMethod.GET, "/api/v1/atendimentos/meus").authenticated()
                .requestMatchers(HttpMethod.GET, "/api/v1/atendimentos/resumo").hasAnyRole(perfis(p -> p != Usuario.Perfil.CIDADAO))
                .requestMatchers(HttpMethod.GET, "/api/v1/atendimentos/**", "/api/v1/setores")
                    .hasAnyRole(perfis(p -> p != Usuario.Perfil.CIDADAO && p != Usuario.Perfil.VEREADOR))
                .requestMatchers("/api/v1/setores/**").hasAnyRole(perfis(Usuario.Perfil::isAdminTier))
                // Leitura: todos, menos cidadãos. Escrita: somente quem não é de consulta
                .requestMatchers(HttpMethod.GET, "/api/v1/**").hasAnyRole(perfis(p -> p != Usuario.Perfil.CIDADAO))
                .requestMatchers("/api/v1/**").hasAnyRole(perfis(p -> !p.isSomenteLeitura()))
                // Demais rotas
                .anyRequest().authenticated()
            )
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authenticationProvider(authenticationProvider())
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    private static String[] perfis(Predicate<Usuario.Perfil> filtro) {
        return Arrays.stream(Usuario.Perfil.values()).filter(filtro).map(Enum::name).toArray(String[]::new);
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
        provider.setUserDetailsService(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder());
        return provider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
