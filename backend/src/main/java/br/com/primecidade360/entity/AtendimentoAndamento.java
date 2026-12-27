package br.com.primecidade360.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

/** Histórico do atendimento: cada linha é uma ação e nunca é alterada. */
@Entity
@Table(name = "atendimento_andamentos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AtendimentoAndamento {

    public enum Acao {
        ABERTURA, MENSAGEM_CIDADAO,
        ENCAMINHAR, RESPONDER, PEDIR_INFORMACAO, NOTA_INTERNA, PRIORIZAR, PRORROGAR, CONCLUIR, ARQUIVAR, REABRIR
    }

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "atendimento_id", nullable = false)
    private Atendimento atendimento;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Acao acao;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Atendimento.Status status;

    @Column(name = "setor_nome", length = 100)
    private String setorNome;

    private String comentario;

    /** Se o cidadão pode ler o comentário. */
    @Column(nullable = false)
    private Boolean publico;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private LocalDateTime criadoEm;
}
