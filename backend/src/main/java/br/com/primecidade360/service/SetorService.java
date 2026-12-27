package br.com.primecidade360.service;

import br.com.primecidade360.entity.Setor;
import br.com.primecidade360.repository.SetorRepository;
import br.com.primecidade360.security.AcessoMunicipio;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SetorService {

    private static final List<String> PADRAO = List.of("Administração", "Assistência Social", "Educação", "Finanças",
            "Jurídico", "Meio Ambiente", "Obras e Serviços Urbanos", "Ouvidoria", "Saúde", "Segurança e Trânsito");

    private final SetorRepository setores;
    private final AcessoMunicipio acesso;

    public record SetorDto(UUID id, String nome, boolean ativo) {}

    /** Na primeira vez, a prefeitura recebe uma lista inicial que pode ser ajustada. */
    @Transactional
    public List<SetorDto> listar(UUID municipioId) {
        acesso.exigir(municipioId);
        if (!setores.existsByMunicipioId(municipioId)) {
            PADRAO.forEach(nome -> setores.criarOuReativar(municipioId, nome));
        }
        return setores.findByMunicipioIdOrderByNome(municipioId).stream()
                .map(s -> new SetorDto(s.getId(), s.getNome(), s.getAtivo())).toList();
    }

    @Transactional
    public void criar(UUID municipioId, String nome) {
        acesso.exigir(municipioId);
        setores.criarOuReativar(municipioId, nome.trim());
    }

    /** O setor não é apagado, para não perder a referência nos pedidos antigos. */
    @Transactional
    public void desativar(UUID id) {
        buscar(id).setAtivo(false);
    }

    Setor buscar(UUID id) {
        Setor setor = setores.findById(id).orElseThrow(() -> new NaoEncontradoException("Setor não encontrado"));
        acesso.exigir(setor.getMunicipio());
        return setor;
    }
}
