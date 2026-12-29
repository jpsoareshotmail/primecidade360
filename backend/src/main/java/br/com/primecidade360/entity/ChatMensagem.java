package br.com.primecidade360.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "chat_mensagens")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChatMensagem {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "cidadao_id", nullable = false, updatable = false)
    private UUID cidadaoId;

    @Column(name = "da_prefeitura", nullable = false, updatable = false)
    private boolean daPrefeitura;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "autor_id", updatable = false)
    private Usuario autor;

    @Column(nullable = false, updatable = false, length = 2000)
    private String texto;

    /** Vista por quem recebeu. */
    @Column(nullable = false)
    private boolean lida;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private LocalDateTime criadoEm;
}
