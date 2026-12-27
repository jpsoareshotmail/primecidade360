package br.com.primecidade360.repository;

import br.com.primecidade360.entity.AtendimentoAndamento.Acao;
import br.com.primecidade360.entity.EmailFila;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public interface EmailFilaRepository extends JpaRepository<EmailFila, UUID> {

    long countByDestinatarioAndAcaoAndCriadoEmAfter(String destinatario, Acao acao, LocalDateTime desde);

    @Query("SELECT e FROM EmailFila e WHERE e.status = 'PENDENTE' AND e.proximaTentativa <= :agora ORDER BY e.criadoEm")
    List<EmailFila> prontos(@Param("agora") LocalDateTime agora, Pageable pagina);

    /** Reserva o envio. Retorna 0 se outra instância do backend já o pegou. */
    @Modifying
    @Transactional
    @Query("""
        UPDATE EmailFila e SET e.status = 'ENVIANDO', e.tentativas = e.tentativas + 1, e.proximaTentativa = :ate
        WHERE e.id = :id AND e.status = 'PENDENTE'
        """)
    int reservar(@Param("id") UUID id, @Param("ate") LocalDateTime ate);

    /** Devolve à fila o envio interrompido porque o backend parou no meio. */
    @Modifying
    @Transactional
    @Query("UPDATE EmailFila e SET e.status = 'PENDENTE' WHERE e.status = 'ENVIANDO' AND e.proximaTentativa < :agora")
    int devolverInterrompidos(@Param("agora") LocalDateTime agora);

    @Modifying
    @Transactional
    @Query("""
        UPDATE EmailFila e SET e.status = :status, e.erro = :erro, e.proximaTentativa = :proxima, e.enviadoEm = :enviadoEm
        WHERE e.id = :id
        """)
    void registrarResultado(@Param("id") UUID id, @Param("status") EmailFila.Status status, @Param("erro") String erro,
                            @Param("proxima") LocalDateTime proxima, @Param("enviadoEm") LocalDateTime enviadoEm);
}
