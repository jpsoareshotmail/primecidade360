package br.com.primecidade360.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "indicadores", schema = "cidade360")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Indicador {

    public enum Periodicidade {
        MENSAL, TRIMESTRAL, ANUAL
    }

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "categoria_id", nullable = false)
    private CategoriaIndicador categoria;

    @Column(nullable = false, length = 200)
    private String nome;

    private String descricao;

    @Column(name = "unidade_medida", length = 50)
    private String unidadeMedida;

    @Column(name = "meta_valor", precision = 15, scale = 4)
    private BigDecimal metaValor;

    @Column(name = "meta_ano")
    private Short metaAno;

    @Column(length = 200)
    private String fonte;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20, columnDefinition = "periodicidade_indicador")
    private Periodicidade periodicidade;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private LocalDateTime criadoEm;
}
