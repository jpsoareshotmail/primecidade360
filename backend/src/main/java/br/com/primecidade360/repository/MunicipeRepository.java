package br.com.primecidade360.repository;

import br.com.primecidade360.entity.Municipe;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface MunicipeRepository extends JpaRepository<Municipe, UUID> {

    @Query("""
        SELECT m FROM Municipe m
        WHERE m.municipio.id = :municipioId
          AND (:search IS NULL OR :search = ''
               OR LOWER(m.nome)  LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(m.cpf)   LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(m.email) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(m.bairro) LIKE LOWER(CONCAT('%', :search, '%')))
        ORDER BY m.nome ASC
        """)
    Page<Municipe> search(
            @Param("municipioId") UUID municipioId,
            @Param("search") String search,
            Pageable pageable);

    Optional<Municipe> findByMunicipioIdAndCpf(UUID municipioId, String cpf);

    long countByMunicipioId(UUID municipioId);

    long countByMunicipioIdAndAtivoTrue(UUID municipioId);

    List<Municipe> findAllByMunicipioIdOrderByNomeAsc(UUID municipioId);
}
