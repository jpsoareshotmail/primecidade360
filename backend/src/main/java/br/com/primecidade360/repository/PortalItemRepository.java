package br.com.primecidade360.repository;

import br.com.primecidade360.entity.PortalItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface PortalItemRepository extends JpaRepository<PortalItem, UUID> {
    List<PortalItem> findByMunicipioId(UUID municipioId);
}
