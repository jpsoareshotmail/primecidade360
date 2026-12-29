package br.com.primecidade360.config;

import br.com.primecidade360.entity.Municipio;
import br.com.primecidade360.repository.MunicipioIbgeRepository;
import br.com.primecidade360.repository.MunicipioRepository;
import lombok.Getter;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.UUID;

/**
 * A prefeitura dona deste ambiente. Cada prefeitura tem a sua instalação, com banco e endereço próprios;
 * CIDADE_IBGE diz qual é a cidade, e o cadastro dela é criado na primeira inicialização.
 */
@Component
@Getter
@Slf4j
public class CidadeInstalada {

    private final UUID id;
    /** Mostra no site o aviso de que os dados são fictícios. */
    private final boolean demonstracao;

    public CidadeInstalada(@Value("${app.cidade.ibge}") String codigoIbge,
                           @Value("${app.cidade.demonstracao}") boolean demonstracao,
                           MunicipioRepository municipios, MunicipioIbgeRepository ibge) {
        String codigo = codigoIbge.trim();
        if (!codigo.matches("\\d{7}")) {
            throw new IllegalStateException("Preencha CIDADE_IBGE em backend/.env com o código IBGE de 7 dígitos da cidade");
        }
        Municipio cidade = municipios.findByCodigoIbge(codigo).orElseGet(() -> ibge.findById(codigo)
                .map(m -> municipios.save(Municipio.builder().nome(m.getNmMun()).estado(m.getSiglaUf()).codigoIbge(codigo)
                        .populacao(m.getPopulacao()).areaKm2(m.getAreaKm2()).build()))
                .orElseThrow(() -> new IllegalStateException("CIDADE_IBGE não corresponde a nenhuma cidade: " + codigo)));
        this.id = cidade.getId();
        this.demonstracao = demonstracao;
        log.info("Ambiente da cidade de {} - {}", cidade.getNome(), cidade.getEstado());
    }

    public boolean eh(UUID municipioId) {
        return id.equals(municipioId);
    }
}
