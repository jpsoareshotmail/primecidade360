package br.com.primecidade360.repository;

import br.com.primecidade360.entity.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, UUID> {
    Optional<Usuario> findByEmail(String email);
    Optional<Usuario> findByEmailAndAtivoTrue(String email);
    Optional<Usuario> findByTokenAtivacao(String tokenAtivacao);
    boolean existsByEmail(String email);
    boolean existsByEmailAndIdNot(String email, UUID id);
    List<Usuario> findByMunicipioIdOrderByNomeAsc(UUID municipioId);
    long countByMunicipioIdAndPerfil(UUID municipioId, Usuario.Perfil perfil);
    long countByMunicipioIdAndPerfilIn(UUID municipioId, Collection<Usuario.Perfil> perfis);
    long countByMunicipioIdAndPerfilInAndAtivoTrue(UUID municipioId, Collection<Usuario.Perfil> perfis);

    /** Administrador ativo ou que já foi ativado um dia; cadastros pendentes não contam. */
    @Query("""
        SELECT COUNT(u) > 0 FROM Usuario u
        WHERE u.municipio.id = :municipioId AND u.perfil IN :perfis
          AND (u.ativo = true OR u.tokenAtivacaoExpiracao IS NULL)
        """)
    boolean existeAdministrador(@Param("municipioId") UUID municipioId, @Param("perfis") Collection<Usuario.Perfil> perfis);
}
