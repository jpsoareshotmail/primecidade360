package br.com.primecidade360.repository;

import br.com.primecidade360.entity.Municipio;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface MunicipioRepository extends JpaRepository<Municipio, UUID> {
    Optional<Municipio> findByCodigoIbge(String codigoIbge);
}
