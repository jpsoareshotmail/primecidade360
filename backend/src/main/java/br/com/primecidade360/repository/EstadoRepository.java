package br.com.primecidade360.repository;

import br.com.primecidade360.entity.Estado;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EstadoRepository extends JpaRepository<Estado, String> {
    List<Estado> findAllByOrderByNmUf();
    Optional<Estado> findBySiglaUf(String siglaUf);
}
