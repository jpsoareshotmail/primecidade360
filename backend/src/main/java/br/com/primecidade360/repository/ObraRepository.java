package br.com.primecidade360.repository;

import br.com.primecidade360.entity.Obra;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ObraRepository extends JpaRepository<Obra, UUID> {

    List<Obra> findByMunicipioIdOrderByCriadoEmDesc(UUID municipioId);

    List<Obra> findByMunicipioIdAndStatusOrderByCriadoEmDesc(UUID municipioId, Obra.StatusObra status);

    List<Obra> findByMunicipioIdAndCategoriaOrderByCriadoEmDesc(UUID municipioId, String categoria);

    List<Obra> findByBairroIdOrderByCriadoEmDesc(UUID bairroId);

    @Query("SELECT o FROM Obra o LEFT JOIN FETCH o.bairro WHERE o.municipio.id = :municipioId ORDER BY o.criadoEm DESC")
    List<Obra> findByMunicipioIdWithBairro(@Param("municipioId") UUID municipioId);

    @Query("SELECT COUNT(o) FROM Obra o WHERE o.municipio.id = :municipioId AND o.status = :status")
    Long countByMunicipioAndStatus(@Param("municipioId") UUID municipioId, @Param("status") Obra.StatusObra status);

    @Query("SELECT o FROM Obra o LEFT JOIN FETCH o.bairro WHERE o.municipio.id = :municipioId ORDER BY o.criadoEm DESC LIMIT 5")
    List<Obra> findTop5ByMunicipioId(@Param("municipioId") UUID municipioId);
}
