package br.com.primecidade360.entity;

import com.fasterxml.jackson.databind.JsonNode;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

/** Área medida por imagem aérea em um lote, e o caminho até a correção do cadastro do IPTU. */
@Entity
@Table(name = "medicoes_imoveis")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MedicaoImovel {

    public enum Situacao { PENDENTE, VISTORIADA, NOTIFICADA, CONTESTADA, APLICADA, DESCARTADA }

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "municipio_id", nullable = false, updatable = false)
    private UUID municipioId;

    /** Nulo: construção que não está no cadastro. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "imovel_id")
    private Imovel imovel;

    @Column(nullable = false, updatable = false, length = 20)
    private String codigo;

    @Column(nullable = false, updatable = false)
    private double latitude;

    @Column(nullable = false, updatable = false)
    private double longitude;

    /** Contornos em GeoJSON. */
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(updatable = false)
    private JsonNode lote;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false, updatable = false)
    private JsonNode construcoes;

    /** Projeção do telhado: não conta os outros pavimentos e inclui o beiral. */
    @Column(name = "area_medida", nullable = false, updatable = false)
    private BigDecimal areaMedida;

    @Column(name = "area_lote", updatable = false)
    private BigDecimal areaLote;

    @Column(nullable = false, updatable = false, length = 200)
    private String fonte;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 12)
    @Builder.Default
    private Situacao situacao = Situacao.PENDENTE;

    @Column(name = "construida_apurada")
    private BigDecimal construidaApurada;

    @Column(name = "terreno_apurado")
    private BigDecimal terrenoApurado;

    private Integer pavimentos;

    /** O proprietário lê este texto quando é avisado. */
    @Column(length = 2000)
    private String observacao;

    @Column(name = "vistoriada_em")
    private LocalDateTime vistoriadaEm;

    @Column(name = "notificada_em")
    private LocalDateTime notificadaEm;

    /** Último dia para contestar. */
    private LocalDate prazo;

    @Column(name = "aceita_em")
    private LocalDateTime aceitaEm;

    @Column(length = 2000)
    private String contestacao;

    @Column(length = 2000)
    private String resposta;

    @Column(name = "encerrada_em")
    private LocalDateTime encerradaEm;

    @Column(name = "construida_anterior")
    private BigDecimal construidaAnterior;

    @Column(name = "terreno_anterior")
    private BigDecimal terrenoAnterior;
}
