package br.com.primecidade360.repository;

import br.com.primecidade360.entity.ValorIndicador;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Repository
public interface ValorIndicadorRepository extends JpaRepository<ValorIndicador, UUID> {

    @Query("SELECT v FROM ValorIndicador v WHERE v.indicador.id = :indicadorId AND v.municipio.id = :municipioId AND v.dataReferencia >= :dataInicio ORDER BY v.dataReferencia")
    List<ValorIndicador> findHistoricoByIndicadorAndMunicipio(
            @Param("indicadorId") UUID indicadorId,
            @Param("municipioId") UUID municipioId,
            @Param("dataInicio") LocalDate dataInicio);

    @Query("SELECT v FROM ValorIndicador v WHERE v.indicador.id = :indicadorId AND v.municipio.id = :municipioId ORDER BY v.dataReferencia DESC LIMIT 2")
    List<ValorIndicador> findDoisUltimosValoresByIndicadorAndMunicipio(
            @Param("indicadorId") UUID indicadorId,
            @Param("municipioId") UUID municipioId);
}
