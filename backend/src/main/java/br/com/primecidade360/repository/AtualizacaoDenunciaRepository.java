package br.com.primecidade360.repository;

import br.com.primecidade360.entity.AtualizacaoDenuncia;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface AtualizacaoDenunciaRepository extends JpaRepository<AtualizacaoDenuncia, UUID> {
    List<AtualizacaoDenuncia> findByDenunciaIdOrderByCriadoEmAsc(UUID denunciaId);
}
