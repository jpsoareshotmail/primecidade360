package br.com.primecidade360.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "imoveis")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Imovel {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "municipio_id", nullable = false)
    private Municipio municipio;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "municipe_id")
    private Municipe municipe;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "empresa_id")
    private Empresa empresa;

    @Column(nullable = false, length = 30, unique = true)
    private String inscricao;

    @Column(nullable = false, length = 30)
    @Builder.Default
    private String tipo = "Residencial";

    @Column(length = 300)
    private String logradouro;

    @Column(length = 20)
    private String numero;

    @Column(length = 100)
    private String complemento;

    @Column(length = 100)
    private String bairro;

    @Column(name = "area_terreno", precision = 10, scale = 2)
    private BigDecimal areaTerrreno;

    @Column(name = "area_construida", precision = 10, scale = 2)
    private BigDecimal areaConstruida;

    @Column(name = "valor_venal", precision = 14, scale = 2)
    private BigDecimal valorVenal;

    @Column(name = "aliquota_iptu", precision = 5, scale = 4)
    @Builder.Default
    private BigDecimal aliquotaIptu = new BigDecimal("0.0050");

    @Column(name = "iptu_anual", precision = 12, scale = 2)
    private BigDecimal iptuAnual;

    @Column(name = "taxa_iluminacao", precision = 12, scale = 2)
    private BigDecimal taxaIluminacao;

    @Column(length = 20)
    @Builder.Default
    private String situacao = "Regular";

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private LocalDateTime criadoEm;
}
