package br.com.primecidade360.service;

import br.com.primecidade360.config.CidadeInstalada;
import br.com.primecidade360.dto.PortalItemRequest;
import br.com.primecidade360.dto.PortalItemResponse;
import br.com.primecidade360.entity.PortalItem;
import br.com.primecidade360.repository.PortalItemRepository;
import br.com.primecidade360.security.AcessoMunicipio;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;
import java.util.stream.Stream;

/** Serviços, agenda, telefones e publicações do site. */
@Service
@RequiredArgsConstructor
public class PortalItemService {

    private static final ZoneId BRASILIA = ZoneId.of("America/Sao_Paulo");
    private static final Comparator<PortalItem> POR_NOME = Comparator
            .comparingInt((PortalItem i) -> "Emergência".equalsIgnoreCase(i.getGrupo()) ? 0 : "Prefeitura".equalsIgnoreCase(i.getGrupo()) ? 1 : 2)
            .thenComparing(PortalItem::getGrupo, Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER))
            .thenComparing(PortalItem::getTitulo, String.CASE_INSENSITIVE_ORDER);

    private final PortalItemRepository itens;
    private final AcessoMunicipio acesso;
    private final CidadeInstalada cidade;

    /** O que o visitante vê: eventos que já passaram e vagas encerradas ficam de fora. */
    @Transactional(readOnly = true)
    public List<PortalItemResponse> publicos() {
        LocalDate hoje = LocalDate.now(BRASILIA);
        return listar(cidade.getId()).filter(i -> !(i.getTipo() == PortalItem.Tipo.EVENTO || i.getTipo() == PortalItem.Tipo.VAGA)
                        || i.getData() == null || !i.getData().isBefore(hoje))
                .map(PortalItemService::responder).toList();
    }

    @Transactional(readOnly = true)
    public List<PortalItemResponse> meus() {
        return listar(acesso.meuMunicipio()).map(PortalItemService::responder).toList();
    }

    @Transactional
    public PortalItemResponse criar(PortalItemRequest dados) {
        return salvar(PortalItem.builder().municipioId(acesso.meuMunicipio()).tipo(dados.tipo()).build(), dados);
    }

    @Transactional
    public PortalItemResponse alterar(UUID id, PortalItemRequest dados) {
        PortalItem item = meu(id);
        if (item.getTipo() != dados.tipo()) throw invalido("O tipo não pode ser alterado");
        return salvar(item, dados);
    }

    @Transactional
    public void excluir(UUID id) {
        itens.delete(meu(id));
    }

    private Stream<PortalItem> listar(UUID municipioId) {
        Comparator<PortalItem> ordem = Comparator.comparing(PortalItem::getTipo).thenComparing((a, b) -> switch (a.getTipo()) {
            case EVENTO -> a.getData().compareTo(b.getData());
            case PUBLICACAO -> b.getData().compareTo(a.getData());
            case VAGA -> b.getCriadoEm().compareTo(a.getCriadoEm());
            case SERVICO, TELEFONE, PERGUNTA -> POR_NOME.compare(a, b);
        });
        return itens.findByMunicipioId(municipioId).stream().sorted(ordem);
    }

    private PortalItem meu(UUID id) {
        PortalItem item = itens.findById(id).orElseThrow(() -> new NaoEncontradoException("Item não encontrado"));
        acesso.exigir(item.getMunicipioId());
        return item;
    }

    private PortalItemResponse salvar(PortalItem i, PortalItemRequest r) {
        String telefone = limpar(r.telefone());
        String link = limpar(r.link());
        switch (r.tipo()) {
            case EVENTO, PUBLICACAO -> { if (r.data() == null) throw invalido("Data é obrigatória"); }
            case TELEFONE -> { if (telefone == null) throw invalido("Telefone é obrigatório"); }
            case PERGUNTA -> { if (limpar(r.descricao()) == null) throw invalido("Resposta é obrigatória"); }
            case VAGA -> { if (limpar(r.grupo()) == null) throw invalido("Empresa é obrigatória"); }
            case SERVICO -> { if (link == null) throw invalido("Link é obrigatório"); }
        }
        i.setTitulo(r.titulo().trim());
        i.setGrupo(limpar(r.grupo()));
        i.setDescricao(limpar(r.descricao()));
        i.setLocal(limpar(r.local()));
        i.setTelefone(telefone);
        i.setHorario(limpar(r.horario()));
        i.setData(r.data());
        i.setLink(link);
        return responder(itens.save(i));
    }

    private static ResponseStatusException invalido(String mensagem) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, mensagem);
    }

    private static PortalItemResponse responder(PortalItem i) {
        return new PortalItemResponse(i.getId(), i.getTipo(), i.getTitulo(), i.getGrupo(), i.getDescricao(), i.getLocal(),
                i.getTelefone(), i.getHorario(), i.getData(), i.getLink());
    }

    private static String limpar(String texto) {
        return texto == null || texto.isBlank() ? null : texto.trim();
    }
}
