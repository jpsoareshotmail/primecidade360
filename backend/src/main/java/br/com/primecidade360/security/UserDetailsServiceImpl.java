package br.com.primecidade360.security;

import br.com.primecidade360.config.CidadeInstalada;
import br.com.primecidade360.entity.Usuario;
import br.com.primecidade360.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Optional;
import java.util.UUID;


@Service
@RequiredArgsConstructor
public class UserDetailsServiceImpl implements UserDetailsService {

    private final UsuarioRepository usuarioRepository;
    private final CidadeInstalada cidade;

    @Override
    public UserDetails loadUserByUsername(String id) throws UsernameNotFoundException {
        Usuario usuario = buscar(id).filter(Usuario::getAtivo)
                // Conta de outra cidade não entra neste ambiente
                .filter(u -> u.getMunicipio() == null || cidade.eh(u.getMunicipio().getId()))
                .orElseThrow(() -> new UsernameNotFoundException("Usuário não encontrado"));

        return new UsuarioAutenticado(usuario);
    }

    private Optional<Usuario> buscar(String id) {
        try {
            return usuarioRepository.findById(UUID.fromString(id));
        } catch (IllegalArgumentException e) {
            return Optional.empty(); // sessão antiga, identificada pelo e-mail: entra de novo
        }
    }
}
