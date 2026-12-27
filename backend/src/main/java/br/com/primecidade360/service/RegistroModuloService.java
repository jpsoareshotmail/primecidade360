package br.com.primecidade360.service;

import br.com.primecidade360.dto.RegistroModuloRequest;
import br.com.primecidade360.dto.RegistroModuloResponse;
import br.com.primecidade360.entity.RegistroModulo;
import br.com.primecidade360.repository.RegistroModuloRepository;
import br.com.primecidade360.security.AcessoMunicipio;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

import static java.util.stream.Collectors.counting;
import static java.util.stream.Collectors.groupingBy;

@Service
@RequiredArgsConstructor
public class RegistroModuloService {

    private final RegistroModuloRepository repository;
    private final AcessoMunicipio acesso;

    public List<RegistroModuloResponse> listar(UUID municipioId, String modulo, String funcionalidade) {
        acesso.exigir(municipioId);
        return repository
                .findByMunicipioIdAndModuloAndFuncionalidadeOrderByCriadoEmDesc(municipioId, modulo, funcionalidade)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public Map<String, Long> stats(UUID municipioId, String modulo) {
        acesso.exigir(municipioId);
        return repository
                .findByMunicipioIdAndModuloOrderByCriadoEmDesc(municipioId, modulo)
                .stream()
                .collect(groupingBy(RegistroModulo::getFuncionalidade, counting()));
    }

    @Transactional
    public RegistroModuloResponse criar(RegistroModuloRequest request) {
        acesso.exigir(request.getMunicipioId());
        RegistroModulo registro = RegistroModulo.builder()
                .municipioId(request.getMunicipioId())
                .modulo(request.getModulo())
                .funcionalidade(request.getFuncionalidade())
                .titulo(request.getTitulo())
                .status(request.getStatus())
                .dados(request.getDados() != null ? request.getDados() : "{}")
                .build();
        return toResponse(repository.save(registro));
    }

    @Transactional
    public RegistroModuloResponse atualizar(UUID id, RegistroModuloRequest request) {
        RegistroModulo registro = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Registro não encontrado: " + id));
        acesso.exigir(registro.getMunicipioId());
        registro.setTitulo(request.getTitulo());
        registro.setStatus(request.getStatus());
        registro.setDados(request.getDados() != null ? request.getDados() : "{}");
        return toResponse(repository.save(registro));
    }

    @Transactional
    public void remover(UUID id) {
        repository.findById(id).ifPresent(r -> {
            acesso.exigir(r.getMunicipioId());
            repository.delete(r);
        });
    }

    private RegistroModuloResponse toResponse(RegistroModulo r) {
        return RegistroModuloResponse.builder()
                .id(r.getId())
                .municipioId(r.getMunicipioId())
                .modulo(r.getModulo())
                .funcionalidade(r.getFuncionalidade())
                .titulo(r.getTitulo())
                .status(r.getStatus())
                .dados(r.getDados())
                .criadoEm(r.getCriadoEm())
                .atualizadoEm(r.getAtualizadoEm())
                .build();
    }
}
