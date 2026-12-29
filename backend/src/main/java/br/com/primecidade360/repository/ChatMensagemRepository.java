package br.com.primecidade360.repository;

import br.com.primecidade360.entity.ChatMensagem;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public interface ChatMensagemRepository extends JpaRepository<ChatMensagem, UUID> {

    interface Resumo {
        UUID getId();
        String getNome();
        String getTexto();
        boolean getDaPrefeitura();
        LocalDateTime getEm();
        long getNovas();
    }

    @Query("SELECT m FROM ChatMensagem m LEFT JOIN FETCH m.autor WHERE m.cidadaoId = :cidadaoId ORDER BY m.criadoEm DESC LIMIT 200")
    List<ChatMensagem> ultimas(@Param("cidadaoId") UUID cidadaoId);

    @Modifying
    @Query("UPDATE ChatMensagem m SET m.lida = true WHERE m.cidadaoId = :cidadaoId AND m.daPrefeitura = :daPrefeitura AND m.lida = false")
    void marcarLidas(@Param("cidadaoId") UUID cidadaoId, @Param("daPrefeitura") boolean daPrefeitura);

    long countByCidadaoIdAndDaPrefeituraTrueAndLidaFalse(UUID cidadaoId);

    @Query("SELECT COUNT(DISTINCT m.cidadaoId) FROM ChatMensagem m, Cidadao c WHERE c.usuarioId = m.cidadaoId "
            + "AND c.municipioId = :municipioId AND m.daPrefeitura = false AND m.lida = false")
    long conversasComNovas(@Param("municipioId") UUID municipioId);

    /** Conversas da cidade com a última mensagem; primeiro as que esperam leitura. */
    @Query(value = """
        SELECT c.usuario_id AS "id", u.nome AS "nome", m.texto AS "texto", m.da_prefeitura AS "daPrefeitura", m.criado_em AS "em",
               (SELECT COUNT(*) FROM chat_mensagens n WHERE n.cidadao_id = c.usuario_id AND NOT n.lida AND NOT n.da_prefeitura) AS "novas"
        FROM cidadaos c JOIN usuarios u ON u.id = c.usuario_id
        JOIN LATERAL (SELECT * FROM chat_mensagens x WHERE x.cidadao_id = c.usuario_id ORDER BY x.criado_em DESC LIMIT 1) m ON TRUE
        WHERE c.municipio_id = :municipioId AND LOWER(u.nome) LIKE CONCAT('%', :busca, '%')
        ORDER BY EXISTS (SELECT 1 FROM chat_mensagens n WHERE n.cidadao_id = c.usuario_id AND NOT n.lida AND NOT n.da_prefeitura) DESC,
                 m.criado_em DESC
        """,
        countQuery = """
        SELECT COUNT(*) FROM cidadaos c JOIN usuarios u ON u.id = c.usuario_id
        WHERE c.municipio_id = :municipioId AND LOWER(u.nome) LIKE CONCAT('%', :busca, '%')
          AND EXISTS (SELECT 1 FROM chat_mensagens x WHERE x.cidadao_id = c.usuario_id)
        """, nativeQuery = true)
    Page<Resumo> conversas(@Param("municipioId") UUID municipioId, @Param("busca") String busca, Pageable pagina);
}
