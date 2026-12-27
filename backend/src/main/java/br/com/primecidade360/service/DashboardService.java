package br.com.primecidade360.service;

import br.com.primecidade360.dto.DashboardSummaryResponse;
import br.com.primecidade360.entity.Atendimento;
import br.com.primecidade360.entity.Municipio;
import br.com.primecidade360.entity.Obra;
import br.com.primecidade360.repository.*;
import br.com.primecidade360.repository.EmpresaRepository;
import br.com.primecidade360.repository.ImpostoEmpresaRepository;
import br.com.primecidade360.repository.ImovelRepository;
import br.com.primecidade360.repository.MunicipeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.stream.Collectors;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final MunicipioRepository municipioRepository;
    private final MunicipeRepository municipeRepository;
    private final EmpresaRepository empresaRepository;
    private final ImovelRepository imovelRepository;
    private final ImpostoEmpresaRepository impostoEmpresaRepository;
    private final ObraRepository obraRepository;
    private final ContratoRepository contratoRepository;
    private final AtendimentoRepository atendimentoRepository;
    private final ReceitaRepository receitaRepository;
    private final DespesaRepository despesaRepository;
    private final JdbcTemplate jdbcTemplate;

    public DashboardSummaryResponse getSummary(UUID municipioId) {
        Municipio municipio = municipioRepository.findById(municipioId)
                .orElseThrow(() -> new NaoEncontradoException("Município não encontrado"));

        // Obras
        Long totalObras = (long) obraRepository.findByMunicipioIdOrderByCriadoEmDesc(municipioId).size();
        Long obrasEmExecucao = obraRepository.countByMunicipioAndStatus(municipioId, Obra.StatusObra.EM_EXECUCAO);
        Long obrasConcluidas = obraRepository.countByMunicipioAndStatus(municipioId, Obra.StatusObra.CONCLUIDA);
        Long obrasParalisadas = obraRepository.countByMunicipioAndStatus(municipioId, Obra.StatusObra.PARALISADA);
        Double percentualConcluidas = totalObras > 0
                ? (obrasConcluidas.doubleValue() / totalObras.doubleValue()) * 100 : 0.0;

        // Contratos
        Long totalContratos = contratoRepository.countByMunicipio(municipioId);
        BigDecimal valorTotalContratos = contratoRepository.sumValorByMunicipio(municipioId);
        if (valorTotalContratos == null) valorTotalContratos = BigDecimal.ZERO;

        // Atendimentos (protocolo, ouvidoria e pedidos de informação)
        Map<Object, Long> atendimentos = atendimentoRepository.contarPorStatus(municipioId).stream()
                .collect(Collectors.toMap(l -> l[0], l -> (Long) l[1]));
        long totalAtendimentos = atendimentos.values().stream().mapToLong(Long::longValue).sum();
        long atendimentosConcluidos = atendimentos.getOrDefault(Atendimento.Status.CONCLUIDO, 0L);
        long atendimentosPendentes = totalAtendimentos - atendimentosConcluidos
                - atendimentos.getOrDefault(Atendimento.Status.ARQUIVADO, 0L);

        // Financeiro do mês atual
        LocalDate inicioMes = LocalDate.now().withDayOfMonth(1);
        LocalDate fimMes = LocalDate.now();
        BigDecimal receitaMes = receitaRepository.sumValorByMunicipioAndPeriodo(municipioId, inicioMes, fimMes);
        if (receitaMes == null) receitaMes = BigDecimal.ZERO;
        BigDecimal despesaMes = despesaRepository.sumValorByMunicipioAndPeriodo(municipioId, inicioMes, fimMes);
        if (despesaMes == null) despesaMes = BigDecimal.ZERO;

        // Munícipes, Empresas, Imóveis
        long totalMunicipes = municipeRepository.countByMunicipioId(municipioId);
        long totalEmpresas  = empresaRepository.countByMunicipioId(municipioId);
        long totalImoveis   = imovelRepository.countByMunicipioId(municipioId);

        // Impostos do exercício vigente
        int anoAtual = LocalDate.now().getYear();
        Long impPendentes = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM impostos_empresa ie " +
                "JOIN empresas e ON ie.empresa_id = e.id " +
                "WHERE e.municipio_id = ? AND ie.status IN ('PENDENTE','VENCIDO') " +
                "AND EXTRACT(YEAR FROM ie.competencia) = ?",
                Long.class, municipioId, anoAtual);
        if (impPendentes == null) impPendentes = 0L;

        Long impPagos = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM impostos_empresa ie " +
                "JOIN empresas e ON ie.empresa_id = e.id " +
                "WHERE e.municipio_id = ? AND ie.status = 'PAGO' " +
                "AND EXTRACT(YEAR FROM ie.competencia) = ?",
                Long.class, municipioId, anoAtual);
        if (impPagos == null) impPagos = 0L;

        BigDecimal impSomaPendente = jdbcTemplate.queryForObject(
                "SELECT COALESCE(SUM(ie.valor), 0) FROM impostos_empresa ie " +
                "JOIN empresas e ON ie.empresa_id = e.id " +
                "WHERE e.municipio_id = ? AND ie.status IN ('PENDENTE','VENCIDO') " +
                "AND EXTRACT(YEAR FROM ie.competencia) = ?",
                BigDecimal.class, municipioId, anoAtual);
        if (impSomaPendente == null) impSomaPendente = BigDecimal.ZERO;

        BigDecimal impSomaPaga = jdbcTemplate.queryForObject(
                "SELECT COALESCE(SUM(ie.valor_pago), 0) FROM impostos_empresa ie " +
                "JOIN empresas e ON ie.empresa_id = e.id " +
                "WHERE e.municipio_id = ? AND ie.status = 'PAGO' " +
                "AND EXTRACT(YEAR FROM ie.competencia) = ?",
                BigDecimal.class, municipioId, anoAtual);
        if (impSomaPaga == null) impSomaPaga = BigDecimal.ZERO;

        return DashboardSummaryResponse.builder()
                .totalObras(totalObras)
                .obrasEmExecucao(obrasEmExecucao)
                .obrasConcluidas(obrasConcluidas)
                .obrasParalisadas(obrasParalisadas)
                .percentualObrasConcluidas(Math.round(percentualConcluidas * 10.0) / 10.0)
                .totalContratos(totalContratos)
                .valorTotalContratos(valorTotalContratos)
                .totalAtendimentos(totalAtendimentos)
                .atendimentosPendentes(atendimentosPendentes)
                .atendimentosConcluidos(atendimentosConcluidos)
                .receitaMes(receitaMes)
                .despesaMes(despesaMes)
                .indicadoresAcimaMetа(0L)
                .totalMunicipes(totalMunicipes)
                .totalEmpresas(totalEmpresas)
                .totalImoveis(totalImoveis)
                .impostosEmpresaPendentes(impPendentes)
                .impostosEmpresaPagos(impPagos)
                .impostosEmpresaSomaPendente(impSomaPendente)
                .impostosEmpresaSomaPaga(impSomaPaga)
                .nomeMunicipio(municipio.getNome())
                .estadoMunicipio(municipio.getEstado())
                .build();
    }
}
