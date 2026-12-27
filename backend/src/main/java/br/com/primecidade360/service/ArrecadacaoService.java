package br.com.primecidade360.service;

import br.com.primecidade360.dto.ArrecadacaoItemResponse;
import br.com.primecidade360.security.AcessoMunicipio;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.sql.Date;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class ArrecadacaoService {

    private final NamedParameterJdbcTemplate jdbc;
    private final AcessoMunicipio acesso;

    /** Todos os impostos (PF e PJ) do município, já com VENCIDO calculado pela data. */
    private static final String IMPOSTOS = """
            WITH impostos AS (
              SELECT 'PF' AS origem, im.id, m.nome, m.cpf AS documento, m.email,
                     im.tipo, im.descricao, im.competencia, im.vencimento, im.valor, im.data_pagamento, im.valor_pago,
                     CASE WHEN im.status = 'PENDENTE' AND im.vencimento < :hoje THEN 'VENCIDO' ELSE im.status END AS status
              FROM impostos_municipe im
              JOIN municipes m ON m.id = im.municipe_id
              WHERE im.municipio_id = :municipioId
              UNION ALL
              SELECT 'PJ', ie.id, e.razao_social, e.cnpj, COALESCE(mr.email, ''),
                     ie.tipo, ie.descricao, ie.competencia, ie.vencimento, ie.valor, ie.data_pagamento, ie.valor_pago,
                     CASE WHEN ie.status = 'PENDENTE' AND ie.vencimento < :hoje THEN 'VENCIDO' ELSE ie.status END
              FROM impostos_empresa ie
              JOIN empresas e ON e.id = ie.empresa_id
              LEFT JOIN municipes mr ON mr.id = e.municipe_id
              WHERE ie.municipio_id = :municipioId
            )
            """;

    /** EM_ABERTO reúne pendentes e vencidos. */
    private static final String FILTRO = """
            FROM impostos
            WHERE (:status = '' OR status = :status OR (:status = 'EM_ABERTO' AND status IN ('PENDENTE', 'VENCIDO')))
              AND (:tipo = '' OR tipo = :tipo)
            """;

    @Transactional(readOnly = true)
    public Page<ArrecadacaoItemResponse> listar(UUID municipioId, String status, String tipo, int page, int size) {
        acesso.exigir(municipioId);
        MapSqlParameterSource params = parametros(municipioId)
                .addValue("status", status == null ? "" : status)
                .addValue("tipo", tipo == null ? "" : tipo)
                .addValue("limite", size)
                .addValue("inicio", (long) page * size);

        Long total = jdbc.queryForObject(IMPOSTOS + "SELECT COUNT(*) " + FILTRO, params, Long.class);
        List<ArrecadacaoItemResponse> itens = jdbc.query(
                IMPOSTOS + "SELECT * " + FILTRO + " ORDER BY vencimento DESC, id LIMIT :limite OFFSET :inicio", params,
                (rs, rowNum) -> ArrecadacaoItemResponse.builder()
                        .id(UUID.fromString(rs.getString("id")))
                        .origem(rs.getString("origem"))
                        .nomeProprietario(rs.getString("nome"))
                        .documento(rs.getString("documento"))
                        .email(rs.getString("email"))
                        .tipo(rs.getString("tipo"))
                        .descricao(rs.getString("descricao"))
                        .competencia(toLocalDate(rs.getDate("competencia")))
                        .vencimento(toLocalDate(rs.getDate("vencimento")))
                        .valor(rs.getBigDecimal("valor"))
                        .status(rs.getString("status"))
                        .dataPagamento(toLocalDate(rs.getDate("data_pagamento")))
                        .valorPago(rs.getBigDecimal("valor_pago"))
                        .build());

        return new PageImpl<>(itens, PageRequest.of(page, size), total == null ? 0L : total);
    }

    /** totalPendente (a vencer) e totalVencido não se sobrepõem; somaPendente é tudo que está em aberto. */
    @Transactional(readOnly = true)
    public Map<String, Object> stats(UUID municipioId, int ano) {
        acesso.exigir(municipioId);
        return jdbc.queryForObject(IMPOSTOS + """
                SELECT COUNT(*) FILTER (WHERE status = 'PENDENTE') AS pendentes,
                       COUNT(*) FILTER (WHERE status = 'VENCIDO')  AS vencidos,
                       COUNT(*) FILTER (WHERE status = 'PAGO')     AS pagos,
                       COALESCE(SUM(valor_pago) FILTER (WHERE status = 'PAGO'), 0) AS soma_pago,
                       COALESCE(SUM(valor) FILTER (WHERE status IN ('PENDENTE', 'VENCIDO')), 0) AS soma_aberto
                FROM impostos
                """, parametros(municipioId), (rs, rowNum) -> {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("totalPendente", rs.getLong("pendentes"));
            map.put("totalVencido", rs.getLong("vencidos"));
            map.put("totalPago", rs.getLong("pagos"));
            map.put("somaPago", rs.getBigDecimal("soma_pago"));
            map.put("somaPendente", rs.getBigDecimal("soma_aberto"));
            return map;
        });
    }

    private static MapSqlParameterSource parametros(UUID municipioId) {
        return new MapSqlParameterSource("municipioId", municipioId).addValue("hoje", Date.valueOf(LocalDate.now()));
    }

    private static LocalDate toLocalDate(Date sqlDate) {
        return sqlDate == null ? null : sqlDate.toLocalDate();
    }
}
