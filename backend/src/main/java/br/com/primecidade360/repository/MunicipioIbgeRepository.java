package br.com.primecidade360.repository;

import br.com.primecidade360.entity.MunicipioIbge;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MunicipioIbgeRepository extends JpaRepository<MunicipioIbge, String> {

    List<MunicipioIbge> findBySiglaUfOrderByNmMun(String siglaUf);

    Optional<MunicipioIbge> findByNmMunIgnoreCaseAndSiglaUfIgnoreCase(String nmMun, String siglaUf);

    @Query("SELECT m FROM MunicipioIbge m WHERE m.siglaUf = :siglaUf ORDER BY m.nmMun")
    List<MunicipioIbge> findByEstado(@Param("siglaUf") String siglaUf);
}
