package br.com.primecidade360.service;

import br.com.primecidade360.dto.ContratoResponse;
import br.com.primecidade360.dto.DespesaResponse;
import br.com.primecidade360.dto.ReceitaResponse;
import br.com.primecidade360.repository.ContratoRepository;
import br.com.primecidade360.repository.DespesaRepository;
import br.com.primecidade360.repository.ReceitaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TransparenciaService {

    private final ContratoRepository contratoRepository;
    private final DespesaRepository despesaRepository;
    private final ReceitaRepository receitaRepository;

    public List<ContratoResponse> findContratos(UUID municipioId) {
        return contratoRepository.findByMunicipioIdOrderByDataAssinaturaDesc(municipioId).stream()
                .map(c -> ContratoResponse.builder()
                        .id(c.getId())
                        .numero(c.getNumero())
                        .objeto(c.getObjeto())
                        .fornecedorNome(c.getFornecedorNome())
                        .fornecedorCnpj(c.getFornecedorCnpj())
                        .valor(c.getValor())
                        .dataAssinatura(c.getDataAssinatura())
                        .dataInicio(c.getDataInicio())
                        .dataFim(c.getDataFim())
                        .modalidade(c.getModalidade())
                        .status(c.getStatus())
                        .linkDocumento(c.getLinkDocumento())
                        .criadoEm(c.getCriadoEm())
                        .build())
                .collect(Collectors.toList());
    }

    public List<DespesaResponse> findDespesas(UUID municipioId) {
        return despesaRepository.findByMunicipioIdOrderByDataDespesaDesc(municipioId).stream()
                .map(d -> DespesaResponse.builder()
                        .id(d.getId())
                        .descricao(d.getDescricao())
                        .categoria(d.getCategoria())
                        .valor(d.getValor())
                        .dataDespesa(d.getDataDespesa())
                        .credor(d.getCredor())
                        .numeroEmpenho(d.getNumeroEmpenho())
                        .fonteRecurso(d.getFonteRecurso())
                        .criadoEm(d.getCriadoEm())
                        .build())
                .collect(Collectors.toList());
    }

    public List<ReceitaResponse> findReceitas(UUID municipioId) {
        return receitaRepository.findByMunicipioIdOrderByDataReceitaDesc(municipioId).stream()
                .map(r -> ReceitaResponse.builder()
                        .id(r.getId())
                        .descricao(r.getDescricao())
                        .categoria(r.getCategoria())
                        .valor(r.getValor())
                        .dataReceita(r.getDataReceita())
                        .fonte(r.getFonte())
                        .criadoEm(r.getCriadoEm())
                        .build())
                .collect(Collectors.toList());
    }
}
