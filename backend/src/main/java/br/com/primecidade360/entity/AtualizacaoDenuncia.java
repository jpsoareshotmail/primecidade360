package br.com.primecidade360.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.ColumnTransformer;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "atualizacoes_denuncia")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AtualizacaoDenuncia {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "denuncia_id", nullable = false)
    private Denuncia denuncia;

    @Enumerated(EnumType.STRING)
    @ColumnTransformer(write = "CAST(? AS status_denuncia)")
    @Column(name = "status_anterior", length = 20, columnDefinition = "status_denuncia")
    private Denuncia.StatusDenuncia statusAnterior;

    @Enumerated(EnumType.STRING)
    @ColumnTransformer(write = "CAST(? AS status_denuncia)")
    @Column(name = "status_novo", nullable = false, length = 20, columnDefinition = "status_denuncia")
    private Denuncia.StatusDenuncia statusNovo;

    private String comentario;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private LocalDateTime criadoEm;
}
