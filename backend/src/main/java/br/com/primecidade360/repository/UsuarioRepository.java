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
    /** O mesmo e-mail pode ter uma conta de cidadão e outra de servidor: quem chama diz qual. */
    default Optional<Usuario> conta(String email, boolean cidadao) {
        return cidadao ? findByEmailAndPerfil(email, Usuario.Perfil.CIDADAO) : findByEmailAndPerfilNot(email, Usuario.Perfil.CIDADAO);
    }

    Optional<Usuario> findByEmailAndPerfil(String email, Usuario.Perfil perfil);
    Optional<Usuario> findByEmailAndPerfilNot(String email, Usuario.Perfil perfil);
    Optional<Usuario> findByTokenAtivacao(String tokenAtivacao);
    boolean existsByEmailAndPerfilNot(String email, Usuario.Perfil perfil);
    boolean existsByEmailAndPerfilNotAndIdNot(String email, Usuario.Perfil perfil, UUID id);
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
