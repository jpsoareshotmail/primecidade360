package br.com.primecidade360.repository;

import br.com.primecidade360.entity.ValorIndicador;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ValorIndicadorRepository extends JpaRepository<ValorIndicador, UUID> {

    List<ValorIndicador> findByIndicadorIdOrderByDataReferenciaDesc(UUID indicadorId);

    @Query("SELECT v FROM ValorIndicador v WHERE v.indicador.id = :indicadorId AND v.dataReferencia >= :dataInicio ORDER BY v.dataReferencia")
    List<ValorIndicador> findHistoricoByIndicador(@Param("indicadorId") UUID indicadorId, @Param("dataInicio") LocalDate dataInicio);

    @Query("SELECT v FROM ValorIndicador v WHERE v.indicador.id = :indicadorId ORDER BY v.dataReferencia DESC LIMIT 1")
    Optional<ValorIndicador> findUltimoValorByIndicador(@Param("indicadorId") UUID indicadorId);

    @Query("SELECT v FROM ValorIndicador v WHERE v.indicador.id = :indicadorId ORDER BY v.dataReferencia DESC LIMIT 2")
    List<ValorIndicador> findDoisUltimosValoresByIndicador(@Param("indicadorId") UUID indicadorId);
}
