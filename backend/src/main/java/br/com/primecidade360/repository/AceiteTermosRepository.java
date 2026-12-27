package br.com.primecidade360.repository;

import br.com.primecidade360.entity.AceiteTermos;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface AceiteTermosRepository extends JpaRepository<AceiteTermos, UUID> {
    /** Só existe aceite para quem se cadastrou pelo formulário público; convidados não têm. */
    boolean existsByUsuarioId(UUID usuarioId);
}
