package br.com.primecidade360.repository;

import br.com.primecidade360.entity.Denuncia;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface DenunciaRepository extends JpaRepository<Denuncia, UUID> {

    Optional<Denuncia> findByProtocolo(String protocolo);

    List<Denuncia> findByMunicipioIdOrderByCriadoEmDesc(UUID municipioId);

    List<Denuncia> findByMunicipioIdAndStatusOrderByCriadoEmDesc(UUID municipioId, Denuncia.StatusDenuncia status);

    @Query("SELECT COUNT(d) FROM Denuncia d WHERE d.municipio.id = :municipioId AND d.status = :status")
    Long countByMunicipioAndStatus(@Param("municipioId") UUID municipioId, @Param("status") Denuncia.StatusDenuncia status);

    @Query("SELECT COUNT(d) FROM Denuncia d WHERE d.municipio.id = :municipioId")
    Long countByMunicipio(@Param("municipioId") UUID municipioId);

    @Query("SELECT d.categoria, COUNT(d) FROM Denuncia d WHERE d.municipio.id = :municipioId GROUP BY d.categoria")
    List<Object[]> countByCategoriaAndMunicipio(@Param("municipioId") UUID municipioId);
}
