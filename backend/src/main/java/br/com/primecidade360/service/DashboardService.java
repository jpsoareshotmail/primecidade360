package br.com.primecidade360.service;

import br.com.primecidade360.dto.DashboardSummaryResponse;
import br.com.primecidade360.entity.Denuncia;
import br.com.primecidade360.entity.Municipio;
import br.com.primecidade360.entity.Obra;
import br.com.primecidade360.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final MunicipioRepository municipioRepository;
    private final ObraRepository obraRepository;
    private final ContratoRepository contratoRepository;
    private final DenunciaRepository denunciaRepository;
    private final ReceitaRepository receitaRepository;
    private final DespesaRepository despesaRepository;

    public DashboardSummaryResponse getSummary(UUID municipioId) {
        Municipio municipio = municipioRepository.findById(municipioId)
                .orElseThrow(() -> new RuntimeException("Município não encontrado: " + municipioId));

        // Obras
        Long totalObras = obraRepository.countByMunicipioAndStatus(municipioId, null) != null
                ? (long) obraRepository.findByMunicipioIdOrderByCriadoEmDesc(municipioId).size()
                : 0L;
        totalObras = (long) obraRepository.findByMunicipioIdOrderByCriadoEmDesc(municipioId).size();

        Long obrasEmExecucao = obraRepository.countByMunicipioAndStatus(municipioId, Obra.StatusObra.EM_EXECUCAO);
        Long obrasConcluidas = obraRepository.countByMunicipioAndStatus(municipioId, Obra.StatusObra.CONCLUIDA);
        Long obrasParalisadas = obraRepository.countByMunicipioAndStatus(municipioId, Obra.StatusObra.PARALISADA);

        Double percentualConcluidas = totalObras > 0
                ? (obrasConcluidas.doubleValue() / totalObras.doubleValue()) * 100
                : 0.0;

        // Contratos
        Long totalContratos = contratoRepository.countByMunicipio(municipioId);
        BigDecimal valorTotalContratos = contratoRepository.sumValorByMunicipio(municipioId);
        if (valorTotalContratos == null) valorTotalContratos = BigDecimal.ZERO;

        // Denúncias
        Long totalDenuncias = denunciaRepository.countByMunicipio(municipioId);
        Long denunciasAbertas = denunciaRepository.countByMunicipioAndStatus(municipioId, Denuncia.StatusDenuncia.ABERTA);
        Long denunciasEmAndamento = denunciaRepository.countByMunicipioAndStatus(municipioId, Denuncia.StatusDenuncia.EM_ANDAMENTO);
        Long denunciasResolvidas = denunciaRepository.countByMunicipioAndStatus(municipioId, Denuncia.StatusDenuncia.RESOLVIDA);

        // Financeiro do mês atual
        LocalDate inicioMes = LocalDate.now().withDayOfMonth(1);
        LocalDate fimMes = LocalDate.now();

        BigDecimal receitaMes = receitaRepository.sumValorByMunicipioAndPeriodo(municipioId, inicioMes, fimMes);
        if (receitaMes == null) receitaMes = BigDecimal.ZERO;

        BigDecimal despesaMes = despesaRepository.sumValorByMunicipioAndPeriodo(municipioId, inicioMes, fimMes);
        if (despesaMes == null) despesaMes = BigDecimal.ZERO;

        return DashboardSummaryResponse.builder()
                .totalObras(totalObras)
                .obrasEmExecucao(obrasEmExecucao)
                .obrasConcluidas(obrasConcluidas)
                .obrasParalisadas(obrasParalisadas)
                .percentualObrasConcluidas(Math.round(percentualConcluidas * 10.0) / 10.0)
                .totalContratos(totalContratos)
                .valorTotalContratos(valorTotalContratos)
                .totalDenuncias(totalDenuncias)
                .denunciasAbertas(denunciasAbertas)
                .denunciasEmAndamento(denunciasEmAndamento)
                .denunciasResolvidas(denunciasResolvidas)
                .receitaMes(receitaMes)
                .despesaMes(despesaMes)
                .indicadoresAcimaMetа(0L)
                .nomeMunicipio(municipio.getNome())
                .estadoMunicipio(municipio.getEstado())
                .build();
    }
}
