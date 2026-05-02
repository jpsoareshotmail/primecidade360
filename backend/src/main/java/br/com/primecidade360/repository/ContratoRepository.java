package br.com.primecidade360.repository;

import br.com.primecidade360.entity.Contrato;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Repository
public interface ContratoRepository extends JpaRepository<Contrato, UUID> {

    List<Contrato> findByMunicipioIdOrderByDataAssinaturaDesc(UUID municipioId);

    List<Contrato> findByMunicipioIdAndStatusOrderByDataAssinaturaDesc(UUID municipioId, String status);

    @Query("SELECT SUM(c.valor) FROM Contrato c WHERE c.municipio.id = :municipioId")
    BigDecimal sumValorByMunicipio(@Param("municipioId") UUID municipioId);

    @Query("SELECT COUNT(c) FROM Contrato c WHERE c.municipio.id = :municipioId")
    Long countByMunicipio(@Param("municipioId") UUID municipioId);
}
