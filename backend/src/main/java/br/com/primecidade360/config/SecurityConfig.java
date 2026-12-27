package br.com.primecidade360.config;

import br.com.primecidade360.entity.Usuario;
import br.com.primecidade360.security.JwtAuthFilter;
import br.com.primecidade360.security.UserDetailsServiceImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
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
            .cors(cors -> cors.configurationSource(new CorsConfig().corsConfigurationSource()))
            .authorizeHttpRequests(auth -> auth
                // Swagger
                .requestMatchers("/swagger-ui/**", "/swagger-ui.html", "/api-docs/**", "/v3/api-docs/**").permitAll()
                // Actuator health
                .requestMatchers("/actuator/health").permitAll()
                // Auth
                .requestMatchers("/api/v1/auth/**").permitAll()
                // Public endpoints
                .requestMatchers(HttpMethod.POST, "/api/v1/contato").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/v1/denuncias").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/denuncias/{protocolo}").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/noticias/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/obras/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/indicadores/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/localidades/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/transparencia/**").permitAll()
                // Perfil do próprio usuário: qualquer autenticado
                .requestMatchers(HttpMethod.GET, "/api/v1/perfil").authenticated()
                // Equipe: somente administradores
                .requestMatchers("/api/v1/usuarios/**").hasAnyRole(perfis(Usuario.Perfil::isAdminTier))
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
