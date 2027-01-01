package br.com.primecidade360.repository;

import br.com.primecidade360.entity.Cidadao;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface CidadaoRepository extends JpaRepository<Cidadao, UUID> {

    boolean existsByMunicipioIdAndCpfAndVerificadoEmIsNotNullAndUsuarioIdNot(UUID municipioId, String cpf, UUID usuarioId);

    Optional<Cidadao> findFirstByMunicipioIdAndCpfAndVerificadoEmIsNotNull(UUID municipioId, String cpf);

    /** Só quem já confirmou o e-mail. "cpf" traz os números da busca, ou "-" quando não há números. */
    @Query(value = """
        SELECT c FROM Cidadao c JOIN FETCH c.usuario u
        WHERE c.municipioId = :municipioId AND c.confirmadoEm IS NOT NULL
          AND (:pendentes = false OR c.verificadoEm IS NULL)
          AND (:busca = '' OR LOWER(u.nome) LIKE CONCAT('%', :busca, '%') OR u.email LIKE CONCAT('%', :busca, '%')
               OR c.cpf LIKE CONCAT(:cpf, '%'))
        ORDER BY c.criadoEm DESC
        """, countQuery = """
        SELECT COUNT(c) FROM Cidadao c JOIN c.usuario u
        WHERE c.municipioId = :municipioId AND c.confirmadoEm IS NOT NULL
          AND (:pendentes = false OR c.verificadoEm IS NULL)
          AND (:busca = '' OR LOWER(u.nome) LIKE CONCAT('%', :busca, '%') OR u.email LIKE CONCAT('%', :busca, '%')
               OR c.cpf LIKE CONCAT(:cpf, '%'))
        """)
    Page<Cidadao> buscar(@Param("municipioId") UUID municipioId, @Param("pendentes") boolean pendentes,
                         @Param("busca") String busca, @Param("cpf") String cpf, Pageable pagina);
}
