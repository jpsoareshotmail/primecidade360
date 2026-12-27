package br.com.primecidade360.repository;

import br.com.primecidade360.entity.Municipio;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface MunicipioRepository extends JpaRepository<Municipio, UUID> {
    Optional<Municipio> findByCodigoIbge(String codigoIbge);
    Optional<Municipio> findByNomeIgnoreCase(String nome);
    Optional<Municipio> findByNomeIgnoreCaseAndEstadoIgnoreCase(String nome, String estado);

    /** Trava o município para que duas ativações simultâneas não criem dois administradores. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT m FROM Municipio m WHERE m.id = :id")
    Optional<Municipio> travar(@Param("id") UUID id);
}
