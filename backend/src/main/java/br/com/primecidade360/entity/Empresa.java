package br.com.primecidade360.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "empresas")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Empresa {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "municipio_id", nullable = false)
    private Municipio municipio;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "municipe_id")
    private Municipe municipe;

    @Column(length = 18)
    private String cnpj;

    @Column(name = "razao_social", nullable = false, length = 300)
    private String razaoSocial;

    @Column(name = "nome_fantasia", length = 200)
    private String nomeFantasia;

    @Column(length = 100)
    private String atividade;

    @Column(length = 10)
    private String cnae;

    @Column(length = 400)
    private String endereco;

    @Column(length = 100)
    private String bairro;

    @Column(name = "regime_tributario", length = 30)
    private String regimeTributario;

    @Column(name = "iss_fixo_mensal", precision = 10, scale = 2)
    private BigDecimal issFixoMensal;

    @Column(length = 20)
    @Builder.Default
    private String situacao = "Ativa";

    @Column(name = "data_abertura")
    private LocalDate dataAbertura;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private LocalDateTime criadoEm;
}
