package br.com.primecidade360.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.UUID;

/** Foto da notícia, separada do texto para não pesar nas listagens. */
@Entity
@Table(name = "noticia_imagens")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class NoticiaImagem {

    @Id
    @Column(name = "noticia_id")
    private UUID noticiaId;

    @Column(nullable = false, length = 20)
    private String formato;

    @Column(nullable = false)
    private byte[] conteudo;
}
