package br.com.primecidade360.repository;

import br.com.primecidade360.entity.ImpostoMunicipe;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public interface ImpostoMunicipeRepository extends JpaRepository<ImpostoMunicipe, UUID> {

    @Query("""
        SELECT i FROM ImpostoMunicipe i
        WHERE i.municipe.id = :municipeId
          AND (:status IS NULL OR :status = ''
               OR (:status = 'VENCIDO' AND (i.status = 'VENCIDO' OR (i.status = 'PENDENTE' AND i.vencimento < :hoje)))
               OR (:status = 'PENDENTE' AND i.status = 'PENDENTE' AND i.vencimento >= :hoje)
               OR (:status NOT IN ('PENDENTE', 'VENCIDO') AND i.status = :status))
        ORDER BY i.dataPagamento DESC, i.vencimento DESC
        """)
    Page<ImpostoMunicipe> findByMunicipe(
            @Param("municipeId") UUID municipeId,
            @Param("status") String status,
            @Param("hoje") LocalDate hoje,
            Pageable pageable);

    long countByMunicipeIdAndStatus(UUID municipeId, String status);

    @Query("SELECT COALESCE(SUM(i.valorPago), 0) FROM ImpostoMunicipe i WHERE i.municipe.id = :municipeId AND i.status = 'PAGO'")
    BigDecimal sumPagoByMunicipe(@Param("municipeId") UUID municipeId);
}
