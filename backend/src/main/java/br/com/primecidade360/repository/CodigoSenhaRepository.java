package br.com.primecidade360.repository;

import br.com.primecidade360.entity.CodigoSenha;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.UUID;

public interface CodigoSenhaRepository extends JpaRepository<CodigoSenha, UUID> {

    /** Conta a tentativa no próprio banco, para que pedidos simultâneos não passem do limite. Zero: não pode tentar. */
    @Modifying
    @Query("UPDATE CodigoSenha c SET c.tentativas = c.tentativas + 1 "
            + "WHERE c.usuarioId = :usuarioId AND c.tentativas < :maximo AND c.expiraEm > :agora")
    int contarTentativa(@Param("usuarioId") UUID usuarioId, @Param("maximo") int maximo, @Param("agora") LocalDateTime agora);
}
