package br.com.primecidade360.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

/** Pedido do cidadão à prefeitura: protocolo digital, ouvidoria ou pedido de informação. */
@Entity
@Table(name = "atendimentos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Atendimento {

    /** Prazos de resposta e de prorrogação, em dias corridos. */
    @Getter
    @RequiredArgsConstructor
    public enum Tipo {
        PROTOCOLO("PRO", 30, 30),
        /** Lei 13.460/2017, art. 16. */
        OUVIDORIA("OUV", 30, 30),
        /** Lei 12.527/2011 (LAI), art. 11. */
        ESIC("SIC", 20, 10);

        private final String prefixo;
        private final int prazoDias;
        private final int prorrogacaoDias;
    }

    public enum Status {
        ABERTO, EM_ANALISE, EM_ANDAMENTO, AGUARDANDO_CIDADAO, CONCLUIDO, ARQUIVADO;

        public boolean isFinal() {
            return this == CONCLUIDO || this == ARQUIVADO;
        }
    }

    public enum Prioridade { BAIXA, MEDIA, ALTA, URGENTE }

    public enum Resultado { ATENDIDO, PARCIAL, NAO_ATENDIDO }

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "municipio_id", nullable = false)
    private Municipio municipio;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "bairro_id")
    private Bairro bairro;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "setor_id")
    private Setor setor;

    /** Conta do cidadão, quando o pedido foi feito com login. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    @Column(nullable = false, unique = true, length = 20)
    private String protocolo;

    /** Código de acesso do cidadão. Nulo apenas nas denúncias anteriores ao atendimento. */
    @Column(name = "chave_hash", length = 100)
    private String chaveHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Tipo tipo;

    @Column(nullable = false, length = 100)
    private String assunto;

    @Column(nullable = false, length = 300)
    private String titulo;

    @Column(nullable = false)
    private String descricao;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private Status status = Status.ABERTO;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private Prioridade prioridade = Prioridade.MEDIA;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private Resultado resultado;

    @Column(nullable = false)
    private LocalDate prazo;

    @Column(nullable = false)
    @Builder.Default
    private Boolean prorrogado = false;

    @Column(nullable = false)
    @Builder.Default
    private Boolean anonimo = false;

    @Column(length = 150)
    private String nome;

    @Column(length = 20)
    private String documento;

    @Column(length = 200)
    private String email;

    @Column(length = 30)
    private String telefone;

    @Column(name = "foto_url")
    private String fotoUrl;

    @Column(precision = 10, scale = 7)
    private BigDecimal latitude;

    @Column(precision = 10, scale = 7)
    private BigDecimal longitude;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private LocalDateTime criadoEm;

    @UpdateTimestamp
    @Column(name = "atualizado_em", nullable = false)
    private LocalDateTime atualizadoEm;

    @Column(name = "concluido_em")
    private LocalDateTime concluidoEm;
}
