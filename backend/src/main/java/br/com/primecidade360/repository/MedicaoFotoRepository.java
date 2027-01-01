package br.com.primecidade360.repository;

import br.com.primecidade360.entity.MedicaoFoto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface MedicaoFotoRepository extends JpaRepository<MedicaoFoto, UUID> {

    @Query("SELECT f.id FROM MedicaoFoto f WHERE f.medicaoId = :medicaoId ORDER BY f.criadoEm, f.id")
    List<UUID> idsDaMedicao(@Param("medicaoId") UUID medicaoId);

    Optional<MedicaoFoto> findByIdAndMedicaoId(UUID id, UUID medicaoId);
}
