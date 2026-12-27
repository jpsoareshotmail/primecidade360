package br.com.primecidade360.service;

import br.com.primecidade360.dto.NotificacaoResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class NotificacaoService {

    private final JdbcTemplate jdbc;

    private static final Map<String, String> MODULO_LABEL = Map.of(
        "seguranca",  "Segurança",
        "financas",   "Finanças",
        "educacao",   "Educação",
        "saude",      "Saúde",
        "cemiterio",  "Cemitério",
        "infraestrutura", "Infraestrutura",
        "meio-ambiente",  "Meio Ambiente"
    );

    private static final Map<String, String> STATUS_NIVEL = new LinkedHashMap<>() {{
        put("Crítico",       "CRITICO");
        put("Alto",          "CRITICO");
        put("Aberto",        "AVISO");
        put("Em tratamento", "AVISO");
        put("Monitorando",   "AVISO");
        put("Alerta",        "AVISO");
        put("Alerta (90%)",  "AVISO");
        put("Acima do limite","CRITICO");
        put("Surto",         "CRITICO");
        put("Emergência",    "CRITICO");
        put("Subfaturamento","AVISO");
    }};

    public List<NotificacaoResponse> listar(UUID municipioId) {
        List<NotificacaoResponse> result = new ArrayList<>();

        // ── 1. Alertas de módulos ──────────────────────────────────
        String sqlAlertas = """
            SELECT id::text, modulo, funcionalidade, titulo, status, criado_em
            FROM registros_modulo
            WHERE municipio_id = ?::uuid
              AND (
                funcionalidade LIKE 'alertas-%'
                OR funcionalidade IN ('defesa-civil','vigilancia-epidemiologica','regulacao-leitos','conformidade-lrf')
              )
              AND status NOT IN ('Resolvido','Encerrado','Normal','Dentro do limite','Aprovado','Publicado','Dentro da meta')
            ORDER BY criado_em DESC
            LIMIT 50
            """;

        jdbc.query(sqlAlertas, rs -> {
            String status = rs.getString("status");
            String nivel = STATUS_NIVEL.getOrDefault(status, "AVISO");
            String modulo = rs.getString("modulo");
            result.add(NotificacaoResponse.builder()
                .id(rs.getString("id"))
                .tipo("ALERTA")
                .nivel(nivel)
                .titulo(rs.getString("titulo"))
                .descricao(labelFuncionalidade(rs.getString("funcionalidade")) + " — " + status)
                .modulo(modulo)
                .moduloLabel(MODULO_LABEL.getOrDefault(modulo, modulo))
                .criadoEm(rs.getTimestamp("criado_em").toLocalDateTime())
                .build());
        }, municipioId.toString());

        // ── 2. Denúncias abertas / urgentes ───────────────────────
        String sqlDenuncias = """
            SELECT id::text, protocolo, titulo, status, prioridade, criado_em
            FROM denuncias
            WHERE municipio_id = ?::uuid
              AND status IN ('ABERTA','EM_ANDAMENTO','EM_ANALISE')
            ORDER BY
              CASE prioridade WHEN 'URGENTE' THEN 1 WHEN 'ALTA' THEN 2 ELSE 3 END,
              criado_em DESC
            LIMIT 20
            """;

        jdbc.query(sqlDenuncias, rs -> {
            String prioridade = rs.getString("prioridade");
            String nivel = "URGENTE".equals(prioridade) ? "CRITICO" : "AVISO".equals(prioridade) ? "INFO" : "AVISO";
            String status = rs.getString("status");
            result.add(NotificacaoResponse.builder()
                .id(rs.getString("id"))
                .tipo("DENUNCIA")
                .nivel(nivel)
                .titulo(rs.getString("titulo"))
                .descricao("Protocolo " + rs.getString("protocolo") + " — " + labelStatus(status) + " · Prioridade " + prioridade)
                .modulo("denuncias")
                .moduloLabel("Denúncias")
                .criadoEm(rs.getTimestamp("criado_em").toLocalDateTime())
                .build());
        }, municipioId.toString());

        // ── 3. Contratos vencendo em até 60 dias ──────────────────
        String sqlContratos = """
            SELECT id::text, numero, objeto, data_fim, status
            FROM contratos
            WHERE municipio_id = ?::uuid
              AND status = 'VIGENTE'
              AND data_fim BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '60 days'
            ORDER BY data_fim ASC
            LIMIT 10
            """;

        jdbc.query(sqlContratos, rs -> {
            java.sql.Date dataFim = rs.getDate("data_fim");
            long dias = java.time.temporal.ChronoUnit.DAYS.between(
                LocalDateTime.now().toLocalDate(),
                dataFim.toLocalDate()
            );
            String nivel = dias <= 15 ? "CRITICO" : "AVISO";
            result.add(NotificacaoResponse.builder()
                .id(rs.getString("id"))
                .tipo("CONTRATO")
                .nivel(nivel)
                .titulo("Contrato " + rs.getString("numero") + " vence em " + dias + " dia(s)")
                .descricao(rs.getString("objeto"))
                .modulo("financas")
                .moduloLabel("Finanças")
                .criadoEm(LocalDateTime.now())
                .build());
        }, municipioId.toString());

        // Ordenar: CRITICO primeiro, depois por data desc
        result.sort(Comparator
            .comparingInt((NotificacaoResponse n) -> "CRITICO".equals(n.getNivel()) ? 0 : "AVISO".equals(n.getNivel()) ? 1 : 2)
            .thenComparing(Comparator.comparing(NotificacaoResponse::getCriadoEm).reversed()));

        return result;
    }

    private String labelFuncionalidade(String slug) {
        return switch (slug) {
            case "alertas-fiscal"            -> "Alertas Fiscais";
            case "alertas-hotspots"          -> "Hotspots de Segurança";
            case "alertas-metas"             -> "Metas Educacionais";
            case "alertas-vencimento"        -> "Vencimentos de Concessões";
            case "defesa-civil"              -> "Defesa Civil";
            case "vigilancia-epidemiologica" -> "Vigilância Epidemiológica";
            case "regulacao-leitos"          -> "Regulação de Leitos";
            case "conformidade-lrf"          -> "Conformidade LRF";
            default -> slug;
        };
    }

    private String labelStatus(String status) {
        return switch (status) {
            case "ABERTA"       -> "Aberta";
            case "EM_ANDAMENTO" -> "Em andamento";
            case "EM_ANALISE"   -> "Em análise";
            default -> status;
        };
    }
}
