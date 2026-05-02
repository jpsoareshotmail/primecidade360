package br.com.primecidade360.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "obras", schema = "cidade360")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Obra {

    public enum StatusObra {
        PLANEJADA, EM_EXECUCAO, CONCLUIDA, PARALISADA, CANCELADA
    }

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "municipio_id", nullable = false)
    private Municipio municipio;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "bairro_id")
    private Bairro bairro;

    @Column(nullable = false, length = 300)
    private String titulo;

    private String descricao;

    @Column(length = 100)
    private String categoria;

    @Column(name = "valor_contrato", precision = 15, scale = 2)
    private BigDecimal valorContrato;

    @Column(name = "valor_executado", precision = 15, scale = 2)
    @Builder.Default
    private BigDecimal valorExecutado = BigDecimal.ZERO;

    @Column(name = "percentual_execucao", precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal percentualExecucao = BigDecimal.ZERO;

    @Column(name = "data_inicio")
    private LocalDate dataInicio;

    @Column(name = "data_prevista_fim")
    private LocalDate dataPrevistaFim;

    @Column(name = "data_conclusao")
    private LocalDate dataConclusao;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20, columnDefinition = "status_obra")
    @Builder.Default
    private StatusObra status = StatusObra.PLANEJADA;

    @Column(precision = 10, scale = 7)
    private BigDecimal latitude;

    @Column(precision = 10, scale = 7)
    private BigDecimal longitude;

    @Column(length = 200)
    private String responsavel;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private LocalDateTime criadoEm;

    @UpdateTimestamp
    @Column(name = "atualizado_em", nullable = false)
    private LocalDateTime atualizadoEm;
}
