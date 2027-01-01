package br.com.primecidade360.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "medicoes_fotos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MedicaoFoto {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "medicao_id", nullable = false, updatable = false)
    private UUID medicaoId;

    @Column(nullable = false, updatable = false, length = 20)
    private String formato;

    @Column(nullable = false, updatable = false)
    private byte[] conteudo;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private LocalDateTime criadoEm;
}
