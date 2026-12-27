package br.com.primecidade360.repository;

import br.com.primecidade360.entity.Municipio;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface MunicipioRepository extends JpaRepository<Municipio, UUID> {
    Optional<Municipio> findByCodigoIbge(String codigoIbge);
    Optional<Municipio> findByNomeIgnoreCase(String nome);
    Optional<Municipio> findByNomeIgnoreCaseAndEstadoIgnoreCase(String nome, String estado);
}
