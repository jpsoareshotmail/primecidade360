package br.com.primecidade360.repository;

import br.com.primecidade360.entity.Empresa;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface EmpresaRepository extends JpaRepository<Empresa, UUID> {

    @Query("""
        SELECT e FROM Empresa e
        WHERE e.municipio.id = :municipioId
          AND (:search IS NULL OR :search = ''
               OR LOWER(e.razaoSocial)  LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(e.nomeFantasia) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(e.cnpj)         LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(e.atividade)    LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(e.bairro)       LIKE LOWER(CONCAT('%', :search, '%')))
          AND (:situacao IS NULL OR :situacao = '' OR e.situacao = :situacao)
          AND (:regime   IS NULL OR :regime   = '' OR e.regimeTributario = :regime)
        ORDER BY e.razaoSocial ASC
        """)
    Page<Empresa> search(
            @Param("municipioId") UUID municipioId,
            @Param("search") String search,
            @Param("situacao") String situacao,
            @Param("regime") String regime,
            Pageable pageable);

    @Query("SELECT e FROM Empresa e LEFT JOIN FETCH e.municipe WHERE e.municipio.id = :municipioId ORDER BY e.razaoSocial ASC")
    List<Empresa> findAllByMunicipioId(@Param("municipioId") UUID municipioId);

    Optional<Empresa> findByMunicipioIdAndCnpj(UUID municipioId, String cnpj);

    long countByMunicipioId(UUID municipioId);

    long countByMunicipioIdAndSituacao(UUID municipioId, String situacao);

    long countByMunicipioIdAndRegimeTributario(UUID municipioId, String regimeTributario);
}
