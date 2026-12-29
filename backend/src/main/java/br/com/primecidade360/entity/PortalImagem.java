package br.com.primecidade360.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "portal_imagens")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PortalImagem {

    public enum Tipo { BRASAO, CAPA, CIDADE }

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "municipio_id", nullable = false)
    private UUID municipioId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private Tipo tipo;

    @Column(nullable = false, length = 20)
    private String formato;

    @Column(nullable = false)
    private byte[] conteudo;

    @Column(name = "atualizado_em", nullable = false)
    private LocalDateTime atualizadoEm;
}
