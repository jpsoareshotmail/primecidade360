package br.com.primecidade360.repository;

import br.com.primecidade360.entity.Receita;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Repository
public interface ReceitaRepository extends JpaRepository<Receita, UUID> {

    List<Receita> findByMunicipioIdOrderByDataReceitaDesc(UUID municipioId);

    List<Receita> findByMunicipioIdAndDataReceitaBetweenOrderByDataReceitaDesc(UUID municipioId, LocalDate inicio, LocalDate fim);

    @Query("SELECT SUM(r.valor) FROM Receita r WHERE r.municipio.id = :municipioId AND r.dataReceita BETWEEN :inicio AND :fim")
    BigDecimal sumValorByMunicipioAndPeriodo(@Param("municipioId") UUID municipioId, @Param("inicio") LocalDate inicio, @Param("fim") LocalDate fim);
}
