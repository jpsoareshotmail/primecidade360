package br.com.primecidade360.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

/** Aviso ao cidadão esperando envio. Gravado junto com o andamento e enviado depois pelo agendador. */
@Entity
@Table(name = "email_fila")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EmailFila {

    public enum Status { PENDENTE, ENVIANDO, ENVIADO, FALHOU }

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "atendimento_id", nullable = false)
    private Atendimento atendimento;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private AtendimentoAndamento.Acao acao;

    @Column(nullable = false, length = 200)
    private String destinatario;

    @Column(nullable = false, length = 200)
    private String assunto;

    @Column(nullable = false)
    private String corpo;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private Status status = Status.PENDENTE;

    @Column(nullable = false)
    @Builder.Default
    private Integer tentativas = 0;

    @Column(length = 500)
    private String erro;

    /** Pendente: quando tentar. Enviando: até quando esperar antes de devolver à fila. */
    @Column(name = "proxima_tentativa", nullable = false)
    @Builder.Default
    private LocalDateTime proximaTentativa = LocalDateTime.now();

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private LocalDateTime criadoEm;

    @Column(name = "enviado_em")
    private LocalDateTime enviadoEm;
}
