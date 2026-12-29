package br.com.primecidade360.repository;

import br.com.primecidade360.entity.PortalImagem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PortalImagemRepository extends JpaRepository<PortalImagem, UUID> {

    /** Sem o conteúdo, para não carregar as imagens ao montar a página. */
    record Resumo(UUID municipioId, PortalImagem.Tipo tipo, LocalDateTime atualizadoEm) {}

    Optional<PortalImagem> findByMunicipioIdAndTipo(UUID municipioId, PortalImagem.Tipo tipo);

    @Query("""
        SELECT new br.com.primecidade360.repository.PortalImagemRepository$Resumo(i.municipioId, i.tipo, i.atualizadoEm)
        FROM PortalImagem i WHERE i.municipioId = :municipioId
        """)
    List<Resumo> resumir(@Param("municipioId") UUID municipioId);
}
