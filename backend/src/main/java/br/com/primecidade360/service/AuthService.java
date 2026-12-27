package br.com.primecidade360.service;

import br.com.primecidade360.dto.LoginRequest;
import br.com.primecidade360.dto.LoginResponse;
import br.com.primecidade360.entity.Usuario;
import br.com.primecidade360.repository.UsuarioRepository;
import br.com.primecidade360.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public LoginResponse login(LoginRequest request) {
        String email = request.getEmail().trim().toLowerCase();

        // Check for inactive account before Spring Security auth to give a specific error
        usuarioRepository.findByEmail(email).ifPresent(u -> {
            if (!u.getAtivo()) {
                throw new ContaInativaException(email);
            }
        });

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.getSenha())
        );

        Usuario usuario = usuarioRepository.findByEmailAndAtivoTrue(email)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        UserDetails userDetails = new User(
                usuario.getEmail(),
                usuario.getSenhaHash(),
                List.of()
        );

        UUID municipioId = usuario.getMunicipio() != null ? usuario.getMunicipio().getId() : null;

        Map<String, Object> claims = new HashMap<>();
        claims.put("perfil", usuario.getPerfil().name());
        claims.put("nome", usuario.getNome());
        claims.put("usuarioId", usuario.getId().toString());
        if (municipioId != null) claims.put("municipioId", municipioId.toString());

        String token = jwtService.generateToken(claims, userDetails);

        String municipioNome   = usuario.getMunicipio() != null ? usuario.getMunicipio().getNome()   : null;
        String municipioEstado = usuario.getMunicipio() != null ? usuario.getMunicipio().getEstado() : null;

        return LoginResponse.builder()
                .token(token)
                .tipo("Bearer")
                .usuarioId(usuario.getId())
                .nome(usuario.getNome())
                .email(usuario.getEmail())
                .perfil(usuario.getPerfil())
                .expiracaoMs(jwtService.getExpiration())
                .municipioId(municipioId)
                .municipioNome(municipioNome)
                .municipioEstado(municipioEstado)
                .build();
    }
}
