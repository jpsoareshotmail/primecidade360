package br.com.primecidade360.repository;

import br.com.primecidade360.entity.Despesa;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Repository
public interface DespesaRepository extends JpaRepository<Despesa, UUID> {

    List<Despesa> findByMunicipioIdOrderByDataDespesaDesc(UUID municipioId);

    List<Despesa> findByMunicipioIdAndDataDespesaBetweenOrderByDataDespesaDesc(UUID municipioId, LocalDate inicio, LocalDate fim);

    @Query("SELECT SUM(d.valor) FROM Despesa d WHERE d.municipio.id = :municipioId AND d.dataDespesa BETWEEN :inicio AND :fim")
    BigDecimal sumValorByMunicipioAndPeriodo(@Param("municipioId") UUID municipioId, @Param("inicio") LocalDate inicio, @Param("fim") LocalDate fim);
}
