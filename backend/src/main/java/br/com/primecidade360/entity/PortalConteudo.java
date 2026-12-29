package br.com.primecidade360.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

/** Textos e contatos da página pública da prefeitura. */
@Entity
@Table(name = "portal_conteudo")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PortalConteudo {

    @Id
    @Column(name = "municipio_id")
    private UUID municipioId;

    private String titulo;
    private String mensagem;
    private String aviso;
    private String sobre;
    private String prefeito;
    private String endereco;
    private String telefone;
    private String email;
    private String horario;
    private String instagram;
    private String facebook;

    @Column(name = "credito_capa")
    private String creditoCapa;

    @Column(name = "credito_cidade")
    private String creditoCidade;

    @UpdateTimestamp
    @Column(name = "atualizado_em", nullable = false)
    private LocalDateTime atualizadoEm;
}
