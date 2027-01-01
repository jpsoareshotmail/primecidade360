package br.com.primecidade360.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "medicoes_andamentos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MedicaoAndamento {

    public enum Acao { VINCULO, VISTORIA, NOTIFICACAO, ACEITE, CONTESTACAO, APLICACAO, DESCARTE }

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "medicao_id", nullable = false, updatable = false)
    private UUID medicaoId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, updatable = false, length = 20)
    private Acao acao;

    @Column(updatable = false, length = 2500)
    private String texto;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "autor_id", updatable = false)
    private Usuario autor;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private LocalDateTime criadoEm;
}
