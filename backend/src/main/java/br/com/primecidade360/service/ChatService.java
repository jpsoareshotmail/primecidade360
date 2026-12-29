package br.com.primecidade360.service;

import br.com.primecidade360.dto.ChatMensagemResponse;
import br.com.primecidade360.entity.*;
import br.com.primecidade360.repository.*;
import br.com.primecidade360.security.AcessoMunicipio;
import br.com.primecidade360.security.UsuarioAutenticado;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

/** Conversa do cidadão com a equipe. O cidadão só alcança a própria; a equipe, as da sua cidade. */
@Service
@RequiredArgsConstructor
public class ChatService {

    private final ChatMensagemRepository mensagens;
    private final CidadaoRepository cidadaos;
    private final UsuarioRepository usuarios;
    private final EmailService email;
    private final AcessoMunicipio acesso;

    // ── Cidadão ─────────────────────────────────────────────────

    @Transactional
    public List<ChatMensagemResponse> minha() {
        UUID eu = eu();
        mensagens.marcarLidas(eu, true);
        return listar(eu, false);
    }

    @Transactional(readOnly = true)
    public long minhasNovas() {
        return mensagens.countByCidadaoIdAndDaPrefeituraTrueAndLidaFalse(eu());
    }

    @Transactional
    public void perguntar(String texto) {
        salvar(eu(), false, texto);
    }

    // ── Prefeitura ──────────────────────────────────────────────

    @Transactional(readOnly = true)
    public Page<ChatMensagemRepository.Resumo> conversas(String busca, int pagina) {
        String termo = busca == null ? "" : busca.trim().toLowerCase(Locale.ROOT).replaceAll("[%_\\\\]", "");
        return mensagens.conversas(acesso.meuMunicipio(), termo, PageRequest.of(Math.max(pagina, 0), 30));
    }

    @Transactional(readOnly = true)
    public long conversasComNovas() {
        return mensagens.conversasComNovas(acesso.meuMunicipio());
    }

    @Transactional
    public List<ChatMensagemResponse> abrir(UUID cidadaoId) {
        daCidade(cidadaoId);
        mensagens.marcarLidas(cidadaoId, false);
        return listar(cidadaoId, true);
    }

    /** Avisa por e-mail só na primeira resposta ainda não lida, para não encher a caixa da pessoa. */
    @Transactional
    public void responder(UUID cidadaoId, String texto) {
        Usuario pessoa = daCidade(cidadaoId).getUsuario();
        boolean avisar = pessoa.getAtivo() && mensagens.countByCidadaoIdAndDaPrefeituraTrueAndLidaFalse(cidadaoId) == 0;
        salvar(cidadaoId, true, texto);
        if (avisar) email.enviarAvisoChat(pessoa.getEmail(), pessoa.getNome(), pessoa.getMunicipio().getNome());
    }

    // ── Apoio ───────────────────────────────────────────────────

    private UUID eu() {
        acesso.meuMunicipio();
        return UsuarioAutenticado.atual().map(UsuarioAutenticado::getId).filter(cidadaos::existsById)
                .orElseThrow(() -> new NaoEncontradoException("Cadastro não encontrado"));
    }

    private Cidadao daCidade(UUID id) {
        Cidadao c = cidadaos.findById(id).orElseThrow(() -> new NaoEncontradoException("Conversa não encontrada"));
        acesso.exigir(c.getMunicipioId());
        return c;
    }

    private void salvar(UUID cidadaoId, boolean daPrefeitura, String texto) {
        UUID autor = UsuarioAutenticado.atual().map(UsuarioAutenticado::getId).orElseThrow();
        mensagens.save(ChatMensagem.builder().cidadaoId(cidadaoId).daPrefeitura(daPrefeitura).autor(usuarios.getReferenceById(autor))
                .texto(texto.trim()).criadoEm(LocalDateTime.now()).build());
    }

    private List<ChatMensagemResponse> listar(UUID cidadaoId, boolean paraEquipe) {
        List<ChatMensagemResponse> lista = new ArrayList<>(mensagens.ultimas(cidadaoId).stream()
                .map(m -> new ChatMensagemResponse(m.getId(), m.isDaPrefeitura(),
                        paraEquipe && m.getAutor() != null ? m.getAutor().getNome() : null, m.getTexto(), m.getCriadoEm())).toList());
        Collections.reverse(lista);
        return lista;
    }
}
