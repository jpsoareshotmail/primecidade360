package br.com.primecidade360.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "denuncias", schema = "cidade360")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Denuncia {

    public enum StatusDenuncia {
        ABERTA, EM_ANALISE, EM_ANDAMENTO, RESOLVIDA, ARQUIVADA
    }

    public enum PrioridadeDenuncia {
        BAIXA, MEDIA, ALTA, URGENTE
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

    @Column(nullable = false, unique = true, length = 20)
    private String protocolo;

    @Column(nullable = false, length = 300)
    private String titulo;

    @Column(nullable = false)
    private String descricao;

    @Column(length = 100)
    private String categoria;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20, columnDefinition = "status_denuncia")
    @Builder.Default
    private StatusDenuncia status = StatusDenuncia.ABERTA;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20, columnDefinition = "prioridade_denuncia")
    @Builder.Default
    private PrioridadeDenuncia prioridade = PrioridadeDenuncia.MEDIA;

    @Column(name = "foto_url")
    private String fotoUrl;

    @Column(precision = 10, scale = 7)
    private BigDecimal latitude;

    @Column(precision = 10, scale = 7)
    private BigDecimal longitude;

    @Column(name = "nome_cidadao", length = 150)
    private String nomeCidadao;

    @Column(name = "email_cidadao", length = 200)
    private String emailCidadao;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private LocalDateTime criadoEm;

    @UpdateTimestamp
    @Column(name = "atualizado_em", nullable = false)
    private LocalDateTime atualizadoEm;
}
