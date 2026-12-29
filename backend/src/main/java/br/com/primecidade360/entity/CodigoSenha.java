package br.com.primecidade360.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

/** Código enviado por e-mail para criar ou trocar a senha. Um por conta: pedir outro invalida o anterior. */
@Entity
@Table(name = "codigos_senha")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CodigoSenha {

    @Id
    @Column(name = "usuario_id")
    private UUID usuarioId;

    /** SHA-256 da conta com o código. */
    @Column(nullable = false, length = 64)
    private String codigo;

    @Column(name = "expira_em", nullable = false)
    private LocalDateTime expiraEm;

    @Column(name = "criado_em", nullable = false)
    private LocalDateTime criadoEm;

    @Column(nullable = false)
    private int tentativas;

    /** Quantos códigos a conta recebeu desde "primeiroEnvio". */
    @Column(nullable = false)
    private int envios;

    @Column(name = "primeiro_envio", nullable = false)
    private LocalDateTime primeiroEnvio;
}
