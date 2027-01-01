package br.com.primecidade360.repository;

import br.com.primecidade360.entity.MedicaoImovel;
import br.com.primecidade360.entity.MedicaoImovel.Situacao;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface MedicaoImovelRepository extends JpaRepository<MedicaoImovel, UUID> {

    /**
     * Grupo da medição na tela; cada uma cai em um só. O telhado medido inclui o beiral, então só conta
     * como área maior o que passa de 15 m² e de 15% do cadastro.
     */
    String GRUPO = """
        (CASE WHEN m.situacao IN (APLICADA, DESCARTADA) THEN 'CONCLUIDA'
              WHEN m.situacao <> PENDENTE THEN 'EM_ANDAMENTO'
              WHEN i.id IS NULL THEN 'SEM_CADASTRO'
              WHEN m.areaMedida - COALESCE(i.areaConstruida, 0) > 15
               AND m.areaMedida > COALESCE(i.areaConstruida, 0) * 1.15 THEN 'AREA_MAIOR'
              ELSE 'COMPATIVEL' END)
        """;

    record ComGrupo(MedicaoImovel medicao, String grupo) {}

    record Total(String grupo, long total) {}

    @Query("SELECT new br.com.primecidade360.repository.MedicaoImovelRepository$ComGrupo(m, " + GRUPO + """
        ) FROM MedicaoImovel m LEFT JOIN m.imovel i LEFT JOIN i.municipe p LEFT JOIN i.empresa e
        WHERE m.municipioId = :municipioId AND (:grupo = '' OR :grupo = """ + GRUPO + """
        ) AND (:busca = '' OR LOWER(m.codigo) LIKE CONCAT('%', :busca, '%') OR LOWER(i.inscricao) LIKE CONCAT('%', :busca, '%')
               OR LOWER(i.logradouro) LIKE CONCAT('%', :busca, '%') OR LOWER(p.nome) LIKE CONCAT('%', :busca, '%')
               OR LOWER(e.razaoSocial) LIKE CONCAT('%', :busca, '%'))
        ORDER BY CASE WHEN m.situacao = CONTESTADA THEN 0 ELSE 1 END,
                 m.areaMedida - COALESCE(i.areaConstruida, 0) DESC, m.codigo
        """)
    Page<ComGrupo> listar(@Param("municipioId") UUID municipioId, @Param("grupo") String grupo,
                          @Param("busca") String busca, Pageable pagina);

    @Query("SELECT new br.com.primecidade360.repository.MedicaoImovelRepository$ComGrupo(m, " + GRUPO + """
        ) FROM MedicaoImovel m LEFT JOIN m.imovel i WHERE m.municipioId = :municipioId
          AND m.latitude BETWEEN :sul AND :norte AND m.longitude BETWEEN :oeste AND :leste ORDER BY m.codigo
        """)
    List<ComGrupo> noMapa(@Param("municipioId") UUID municipioId, @Param("sul") double sul, @Param("oeste") double oeste,
                          @Param("norte") double norte, @Param("leste") double leste, Pageable limite);

    @Query("SELECT new br.com.primecidade360.repository.MedicaoImovelRepository$Total(" + GRUPO + ", COUNT(m)) "
            + "FROM MedicaoImovel m LEFT JOIN m.imovel i WHERE m.municipioId = :municipioId GROUP BY 1")
    List<Total> totais(@Param("municipioId") UUID municipioId);

    @Query("SELECT MIN(m.latitude), MIN(m.longitude), MAX(m.latitude), MAX(m.longitude) FROM MedicaoImovel m WHERE m.municipioId = :municipioId")
    List<Object[]> limites(@Param("municipioId") UUID municipioId);

    @Query("SELECT new br.com.primecidade360.repository.MedicaoImovelRepository$ComGrupo(m, " + GRUPO
            + ") FROM MedicaoImovel m LEFT JOIN m.imovel i WHERE m.id = :id")
    Optional<ComGrupo> comGrupo(@Param("id") UUID id);

    /** Trava a linha: dois cliques ou duas pessoas não passam pela mesma etapa juntos. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT m FROM MedicaoImovel m WHERE m.id = :id")
    Optional<MedicaoImovel> paraAlterar(@Param("id") UUID id);

    boolean existsByImovelIdAndSituacaoNotIn(UUID imovelId, Collection<Situacao> situacoes);

    boolean existsByMunicipioId(UUID municipioId);

    /** Só o que o proprietário já foi avisado. */
    List<MedicaoImovel> findByImovelMunicipeIdAndNotificadaEmIsNotNullOrderByNotificadaEmDesc(UUID municipeId);
}
