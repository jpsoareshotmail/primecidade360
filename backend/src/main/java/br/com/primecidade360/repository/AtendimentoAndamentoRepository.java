package br.com.primecidade360.repository;

import br.com.primecidade360.entity.AtendimentoAndamento;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface AtendimentoAndamentoRepository extends JpaRepository<AtendimentoAndamento, UUID> {

    @EntityGraph(attributePaths = "usuario")
    List<AtendimentoAndamento> findByAtendimentoIdOrderByCriadoEmAsc(UUID atendimentoId);
}
