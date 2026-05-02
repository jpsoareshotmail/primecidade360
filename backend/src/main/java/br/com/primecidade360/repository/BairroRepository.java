package br.com.primecidade360.repository;

import br.com.primecidade360.entity.Bairro;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface BairroRepository extends JpaRepository<Bairro, UUID> {
    List<Bairro> findByMunicipioIdOrderByNome(UUID municipioId);
}
