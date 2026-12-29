package br.com.primecidade360.repository;

import br.com.primecidade360.entity.NoticiaImagem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface NoticiaImagemRepository extends JpaRepository<NoticiaImagem, UUID> {
}
