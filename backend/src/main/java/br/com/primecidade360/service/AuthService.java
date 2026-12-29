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
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public LoginResponse login(LoginRequest request) {
        String email = request.getEmail().trim().toLowerCase();

        Optional<Usuario> conta = usuarioRepository.conta(email, request.isCidadao());
        if (conta.isPresent() && !conta.get().getAtivo()) throw new ContaInativaException(email);

        // Sem conta, confere um id que não existe: a resposta é igual à de senha errada
        String id = conta.map(Usuario::getId).orElseGet(UUID::randomUUID).toString();
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(id, request.getSenha()));

        Usuario usuario = conta.orElseThrow();
        UserDetails userDetails = new User(id, usuario.getSenhaHash(), List.of());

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
