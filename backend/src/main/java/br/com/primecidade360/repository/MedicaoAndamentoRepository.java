package br.com.primecidade360.repository;

import br.com.primecidade360.entity.MedicaoAndamento;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface MedicaoAndamentoRepository extends JpaRepository<MedicaoAndamento, UUID> {

    @EntityGraph(attributePaths = "autor")
    List<MedicaoAndamento> findByMedicaoIdOrderByCriadoEmAsc(UUID medicaoId);
}
