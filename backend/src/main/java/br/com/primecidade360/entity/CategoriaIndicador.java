package br.com.primecidade360.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.UUID;

@Entity
@Table(name = "categorias_indicador", schema = "cidade360")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CategoriaIndicador {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, length = 100, unique = true)
    private String nome;

    @Column(length = 50)
    private String icone;

    @Column(length = 20)
    private String cor;

    private String descricao;

    @Column(nullable = false)
    @Builder.Default
    private Short ordem = 0;
}
