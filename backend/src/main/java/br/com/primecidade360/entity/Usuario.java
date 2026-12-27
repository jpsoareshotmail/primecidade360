package br.com.primecidade360.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "usuarios")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Usuario {

    public enum Perfil {
        // Admin tier — can manage users and all data
        PREFEITO, VICE_PREFEITO, SECRETARIO, ADMIN,
        // Gestor tier — can manage data
        DIRETOR, COORDENADOR, ASSESSOR, GESTOR, FISCAL, TECNICO, SERVIDOR,
        // Viewer tier — read-only
        VEREADOR, PROCURADOR, CONTROLADOR, CIDADAO;

        public boolean isAdminTier() {
            return this == PREFEITO || this == VICE_PREFEITO || this == SECRETARIO || this == ADMIN;
        }

        public boolean isSomenteLeitura() {
            return this == VEREADOR || this == PROCURADOR || this == CONTROLADOR || this == CIDADAO;
        }
    }

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, length = 150)
    private String nome;

    @Column(nullable = false, length = 200, unique = true)
    private String email;

    @Column(name = "senha_hash", nullable = false, length = 255)
    private String senhaHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Perfil perfil;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "municipio_id")
    private Municipio municipio;

    @Column(nullable = false)
    @Builder.Default
    private Boolean ativo = true;

    @Column(name = "token_ativacao", length = 100, unique = true)
    private String tokenAtivacao;

    @Column(name = "token_ativacao_expiracao")
    private LocalDateTime tokenAtivacaoExpiracao;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private LocalDateTime criadoEm;

    @UpdateTimestamp
    @Column(name = "atualizado_em", nullable = false)
    private LocalDateTime atualizadoEm;
}
