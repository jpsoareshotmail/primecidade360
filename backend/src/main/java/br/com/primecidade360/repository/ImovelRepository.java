package br.com.primecidade360.repository;

import br.com.primecidade360.entity.Imovel;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ImovelRepository extends JpaRepository<Imovel, UUID> {

    @Query("""
        SELECT i FROM Imovel i
        WHERE i.municipio.id = :municipioId
          AND (:search IS NULL OR :search = ''
               OR LOWER(i.inscricao)  LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(i.logradouro) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(i.bairro)     LIKE LOWER(CONCAT('%', :search, '%')))
          AND (:tipo     IS NULL OR :tipo     = '' OR i.tipo     = :tipo)
          AND (:situacao IS NULL OR :situacao = '' OR i.situacao = :situacao)
        ORDER BY i.inscricao ASC
        """)
    Page<Imovel> search(
            @Param("municipioId") UUID municipioId,
            @Param("search") String search,
            @Param("tipo") String tipo,
            @Param("situacao") String situacao,
            Pageable pageable);

    @Query("SELECT i FROM Imovel i LEFT JOIN FETCH i.municipe LEFT JOIN FETCH i.empresa WHERE i.municipio.id = :municipioId ORDER BY i.inscricao ASC")
    List<Imovel> findAllByMunicipioId(@Param("municipioId") UUID municipioId);

    List<Imovel> findByMunicipeIdOrderByInscricaoAsc(UUID municipeId);

    Optional<Imovel> findByInscricao(String inscricao);

    long countByMunicipioId(UUID municipioId);

    long countByMunicipioIdAndTipo(UUID municipioId, String tipo);

    @Query("SELECT COALESCE(SUM(i.iptuAnual), 0) FROM Imovel i WHERE i.municipio.id = :municipioId")
    BigDecimal sumIptuAnualByMunicipioId(@Param("municipioId") UUID municipioId);

    @Query("SELECT MAX(i.inscricao) FROM Imovel i WHERE i.municipio.id = :municipioId AND i.inscricao LIKE :prefix%")
    Optional<String> findMaxInscricaoByPrefix(@Param("municipioId") UUID municipioId, @Param("prefix") String prefix);
}
