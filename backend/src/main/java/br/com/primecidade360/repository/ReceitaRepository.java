package br.com.primecidade360.repository;

import br.com.primecidade360.entity.Receita;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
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

    @Query("SELECT r FROM Receita r WHERE r.municipio.id = :municipioId AND (:search IS NULL OR :search = '' OR LOWER(r.descricao) LIKE LOWER(CONCAT('%',:search,'%')) OR LOWER(r.categoria) LIKE LOWER(CONCAT('%',:search,'%'))) AND (:categoria IS NULL OR :categoria = '' OR r.categoria = :categoria) ORDER BY r.dataReceita DESC")
    Page<Receita> search(@Param("municipioId") UUID municipioId, @Param("search") String search, @Param("categoria") String categoria, Pageable pageable);

    long countByMunicipioId(UUID municipioId);

    @Query("SELECT COALESCE(SUM(r.valor),0) FROM Receita r WHERE r.municipio.id = :municipioId AND YEAR(r.dataReceita) = :ano")
    BigDecimal sumByMunicipioAndAno(@Param("municipioId") UUID municipioId, @Param("ano") int ano);
}
