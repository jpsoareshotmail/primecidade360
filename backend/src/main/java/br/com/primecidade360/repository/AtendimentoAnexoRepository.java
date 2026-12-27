package br.com.primecidade360.repository;

import br.com.primecidade360.entity.AtendimentoAnexo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface AtendimentoAnexoRepository extends JpaRepository<AtendimentoAnexo, UUID> {

    /** Dados do anexo sem o conteúdo, que só é lido no download. */
    record Resumo(UUID id, UUID andamentoId, String nome, String tipo, Integer tamanho) {}

    @Query("""
        SELECT new br.com.primecidade360.repository.AtendimentoAnexoRepository$Resumo(
            x.id, x.andamento.id, x.nome, x.tipo, x.tamanho)
        FROM AtendimentoAnexo x WHERE x.atendimento.id = :id ORDER BY x.nome
        """)
    List<Resumo> listar(@Param("id") UUID atendimentoId);

    long countByAtendimentoId(UUID atendimentoId);
}
