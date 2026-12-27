package br.com.primecidade360.repository;

import br.com.primecidade360.entity.Atendimento;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AtendimentoRepository
        extends JpaRepository<Atendimento, UUID>, JpaSpecificationExecutor<Atendimento> {

    Optional<Atendimento> findByProtocolo(String protocolo);

    boolean existsByProtocolo(String protocolo);

    /** Trava o pedido para que duas ações simultâneas não se atropelem. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT a FROM Atendimento a WHERE a.id = :id")
    Optional<Atendimento> travar(@Param("id") UUID id);

    List<Atendimento> findByUsuarioIdOrderByCriadoEmDesc(UUID usuarioId);

    @Query("SELECT a.status, COUNT(a) FROM Atendimento a WHERE a.municipio.id = :municipioId GROUP BY a.status")
    List<Object[]> contarPorStatus(@Param("municipioId") UUID municipioId);

    @Query("SELECT a.assunto, COUNT(a) FROM Atendimento a WHERE a.municipio.id = :municipioId GROUP BY a.assunto")
    List<Object[]> contarPorAssunto(@Param("municipioId") UUID municipioId);

    @Query("""
        SELECT COUNT(a) FROM Atendimento a
        WHERE a.municipio.id = :municipioId AND a.concluidoEm IS NULL AND a.prazo BETWEEN :de AND :ate
        """)
    long contarPendentesComPrazo(@Param("municipioId") UUID municipioId, @Param("de") LocalDate de, @Param("ate") LocalDate ate);

    @Query("SELECT COUNT(a) FROM Atendimento a WHERE a.municipio.id = :municipioId AND a.status = 'CONCLUIDO' AND a.concluidoEm >= :desde")
    long contarConcluidosDesde(@Param("municipioId") UUID municipioId, @Param("desde") LocalDateTime desde);
}
