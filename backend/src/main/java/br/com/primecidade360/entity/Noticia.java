package br.com.primecidade360.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "noticias")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Noticia {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "municipio_id", nullable = false)
    private Municipio municipio;

    @Column(nullable = false, length = 300)
    private String titulo;

    private String resumo;

    private String conteudo;

    @Column(name = "imagem_url")
    private String imagemUrl;

    @Column(name = "imagem_credito")
    private String imagemCredito;

    @Column(nullable = false)
    @Builder.Default
    private Boolean publicado = false;

    @Column(name = "data_publicacao")
    private LocalDateTime dataPublicacao;

    @Column(length = 100)
    private String categoria;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private LocalDateTime criadoEm;
}
