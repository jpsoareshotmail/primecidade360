package br.com.primecidade360.repository;

import br.com.primecidade360.entity.Setor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface SetorRepository extends JpaRepository<Setor, UUID> {

    List<Setor> findByMunicipioIdOrderByNome(UUID municipioId);

    boolean existsByMunicipioId(UUID municipioId);

    /** Cria o setor ou reativa o que já existe com o mesmo nome. */
    @Modifying
    @Query(value = """
        INSERT INTO setores (municipio_id, nome) VALUES (:municipioId, :nome)
        ON CONFLICT (municipio_id, nome) DO UPDATE SET ativo = TRUE
        """, nativeQuery = true)
    void criarOuReativar(@Param("municipioId") UUID municipioId, @Param("nome") String nome);
}
