package br.com.primecidade360.repository;

import br.com.primecidade360.dto.FiltroConstrucoes;
import br.com.primecidade360.entity.ConstrucaoMapeada;
import br.com.primecidade360.entity.Municipio;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public interface ConstrucaoMapeadaRepository extends JpaRepository<ConstrucaoMapeada, UUID> {

    interface Resumo {
        long getTotal();
        BigDecimal getArea();
        long getConfiaveis();
        long getNovas();
        Double getSul();
        Double getOeste();
        Double getNorte();
        Double getLeste();
    }

    interface Soma {
        long getTotal();
        BigDecimal getArea();
    }

    interface Celula {
        double getLatitude();
        double getLongitude();
        long getTotal();
        BigDecimal getArea();
    }

    @Query("SELECT m FROM Municipio m WHERE EXISTS (SELECT 1 FROM ConstrucaoMapeada c WHERE c.municipioId = m.id) ORDER BY m.nome, m.estado")
    List<Municipio> cidades();

    String NA_VISTA = " FROM construcoes_mapeadas WHERE municipio_id = :municipioId"
            + " AND latitude BETWEEN :sul AND :norte AND longitude BETWEEN :oeste AND :leste"
            + " AND area >= :#{#filtro.areaMin} AND area < :#{#filtro.areaMax} AND confianca >= :#{#filtro.certeza} AND COALESCE(apareceu_em, 0) >= :#{#filtro.novasDesde} ";

    @Query(value = """
        SELECT COUNT(*) AS "total", COALESCE(SUM(area), 0) AS "area", COUNT(*) FILTER (WHERE confianca >= 0.75) AS "confiaveis", COUNT(apareceu_em) AS "novas",
               MIN(latitude) AS "sul", MIN(longitude) AS "oeste", MAX(latitude) AS "norte", MAX(longitude) AS "leste"
        FROM construcoes_mapeadas WHERE municipio_id = :municipioId
        """, nativeQuery = true)
    Resumo resumo(@Param("municipioId") UUID municipioId);

    @Query(value = "SELECT COUNT(*) AS \"total\", COALESCE(SUM(area), 0) AS \"area\"" + NA_VISTA, nativeQuery = true)
    Soma somar(@Param("municipioId") UUID municipioId, @Param("sul") double sul, @Param("oeste") double oeste,
               @Param("norte") double norte, @Param("leste") double leste, @Param("filtro") FiltroConstrucoes filtro);

    @Query("SELECT c FROM ConstrucaoMapeada c WHERE c.municipioId = :municipioId "
            + "AND c.latitude BETWEEN :sul AND :norte AND c.longitude BETWEEN :oeste AND :leste "
            + "AND c.area >= :#{#filtro.areaMin} AND c.area < :#{#filtro.areaMax} AND c.confianca >= :#{#filtro.certeza} AND COALESCE(c.apareceuEm, 0) >= :#{#filtro.novasDesde}")
    List<ConstrucaoMapeada> naVista(@Param("municipioId") UUID municipioId, @Param("sul") double sul, @Param("oeste") double oeste,
                                    @Param("norte") double norte, @Param("leste") double leste, @Param("filtro") FiltroConstrucoes filtro);

    /** Quantas há em cada quadrado de "passo" graus; latitude e longitude são o canto sudoeste. */
    @Query(value = "SELECT FLOOR(latitude / :passo) * :passo AS \"latitude\", FLOOR(longitude / :passo) * :passo AS \"longitude\", "
            + "COUNT(*) AS \"total\", SUM(area) AS \"area\"" + NA_VISTA + "GROUP BY 1, 2", nativeQuery = true)
    List<Celula> agrupar(@Param("municipioId") UUID municipioId, @Param("sul") double sul, @Param("oeste") double oeste,
                         @Param("norte") double norte, @Param("leste") double leste, @Param("passo") double passo, @Param("filtro") FiltroConstrucoes filtro);
}
