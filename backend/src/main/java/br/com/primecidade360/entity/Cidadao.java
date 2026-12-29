package br.com.primecidade360.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

/** Dados do cadastro feito pelo próprio cidadão no site. */
@Entity
@Table(name = "cidadaos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Cidadao {

    @Id
    @Column(name = "usuario_id")
    private UUID usuarioId;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id", insertable = false, updatable = false)
    private Usuario usuario;

    @Column(name = "municipio_id", nullable = false, updatable = false)
    private UUID municipioId;

    /** Só números. */
    @Column(nullable = false, length = 11)
    private String cpf;

    @Column(name = "data_nascimento", nullable = false)
    private LocalDate dataNascimento;

    private String telefone;

    @Column(name = "confirmado_em")
    private LocalDateTime confirmadoEm;

    @Column(name = "verificado_em")
    private LocalDateTime verificadoEm;

    @Column(name = "verificado_por")
    private UUID verificadoPor;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private LocalDateTime criadoEm;
}
