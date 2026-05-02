package br.com.primecidade360.repository;

import br.com.primecidade360.entity.Indicador;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface IndicadorRepository extends JpaRepository<Indicador, UUID> {

    List<Indicador> findByCategoriaIdOrderByNome(UUID categoriaId);

    @Query("SELECT i FROM Indicador i JOIN FETCH i.categoria ORDER BY i.categoria.ordem, i.nome")
    List<Indicador> findAllWithCategoria();

    @Query("SELECT i FROM Indicador i JOIN FETCH i.categoria WHERE i.categoria.id = :categoriaId")
    List<Indicador> findByCategoriaWithCategoria(@Param("categoriaId") UUID categoriaId);
}
