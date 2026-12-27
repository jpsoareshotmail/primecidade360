package br.com.primecidade360.repository;

import br.com.primecidade360.entity.ImpostoEmpresa;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public interface ImpostoEmpresaRepository extends JpaRepository<ImpostoEmpresa, UUID> {

    @Query("""
        SELECT i FROM ImpostoEmpresa i
        WHERE i.empresa.id = :empresaId
          AND (:status IS NULL OR :status = '' OR i.status = :status)
        ORDER BY i.vencimento DESC
        """)
    Page<ImpostoEmpresa> findByEmpresa(
            @Param("empresaId") UUID empresaId,
            @Param("status") String status,
            Pageable pageable);

    @Query("""
        SELECT i FROM ImpostoEmpresa i
        WHERE i.empresa.id = :empresaId
        ORDER BY i.vencimento DESC
        """)
    List<ImpostoEmpresa> findAllByEmpresaId(@Param("empresaId") UUID empresaId);

    long countByEmpresaIdAndStatus(UUID empresaId, String status);

    @Query("SELECT COALESCE(SUM(i.valor), 0) FROM ImpostoEmpresa i WHERE i.empresa.id = :empresaId AND i.status IN ('PENDENTE','VENCIDO')")
    BigDecimal sumPendenteByEmpresa(@Param("empresaId") UUID empresaId);

    @Query("SELECT COALESCE(SUM(i.valorPago), 0) FROM ImpostoEmpresa i WHERE i.empresa.id = :empresaId AND i.status = 'PAGO'")
    BigDecimal sumPagoByEmpresa(@Param("empresaId") UUID empresaId);
}
