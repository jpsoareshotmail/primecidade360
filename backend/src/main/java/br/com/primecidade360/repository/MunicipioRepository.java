package br.com.primecidade360.repository;

import br.com.primecidade360.entity.Municipio;
import br.com.primecidade360.entity.Usuario;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface MunicipioRepository extends JpaRepository<Municipio, UUID> {
    Optional<Municipio> findByCodigoIbge(String codigoIbge);
    Optional<Municipio> findByNomeIgnoreCase(String nome);
    Optional<Municipio> findByNomeIgnoreCaseAndEstadoIgnoreCase(String nome, String estado);

    /** Prefeituras com alguém da administração ativo, ou seja, que podem receber denúncias. */
    @Query("""
        SELECT m FROM Municipio m
        WHERE EXISTS (SELECT 1 FROM Usuario u WHERE u.municipio = m AND u.ativo = true AND u.perfil IN :perfis)
        ORDER BY m.nome, m.estado
        """)
    List<Municipio> findComAdministradorAtivo(@Param("perfis") Collection<Usuario.Perfil> perfis);

    /** Trava o município para que duas ativações simultâneas não criem dois administradores. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT m FROM Municipio m WHERE m.id = :id")
    Optional<Municipio> travar(@Param("id") UUID id);
}
