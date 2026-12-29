package br.com.primecidade360.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

/** Serviço, evento, telefone, publicação, pergunta frequente ou vaga de emprego no site da prefeitura. */
@Entity
@Table(name = "portal_itens")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PortalItem {

    public enum Tipo { SERVICO, EVENTO, TELEFONE, PUBLICACAO, PERGUNTA, VAGA }

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "municipio_id", nullable = false, updatable = false)
    private UUID municipioId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, updatable = false, length = 12)
    private Tipo tipo;

    @Column(nullable = false, length = 200)
    private String titulo;

    private String grupo;
    private String descricao;
    private String local;
    private String telefone;
    private String horario;
    private LocalDate data;
    private String link;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private LocalDateTime criadoEm;
}
