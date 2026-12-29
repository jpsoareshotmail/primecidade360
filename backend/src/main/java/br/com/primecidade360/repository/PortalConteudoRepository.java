package br.com.primecidade360.repository;

import br.com.primecidade360.entity.PortalConteudo;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface PortalConteudoRepository extends JpaRepository<PortalConteudo, UUID> {
}
