package br.com.primecidade360.repository;

import br.com.primecidade360.entity.Noticia;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface NoticiaRepository extends JpaRepository<Noticia, UUID> {
    List<Noticia> findByMunicipioIdAndPublicadoTrueOrderByDataPublicacaoDesc(UUID municipioId);
    List<Noticia> findByMunicipioIdOrderByDataPublicacaoDesc(UUID municipioId);
}
