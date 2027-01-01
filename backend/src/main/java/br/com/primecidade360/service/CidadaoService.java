package br.com.primecidade360.service;

import br.com.primecidade360.dto.*;
import br.com.primecidade360.entity.*;
import br.com.primecidade360.repository.*;
import br.com.primecidade360.security.AcessoMunicipio;
import br.com.primecidade360.security.UsuarioAutenticado;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/** Área do cidadão, e a conferência das contas pela prefeitura. */
@Service
@RequiredArgsConstructor
public class CidadaoService {

    private final CidadaoRepository cidadaos;
    private final MunicipeRepository municipes;
    private final ImovelRepository imoveis;
    private final ImpostoMunicipeService impostos;
    private final CodigoSenhaRepository codigos;
    private final AcessoMunicipio acesso;

    // ── Cidadão logado ──────────────────────────────────────────

    @Transactional(readOnly = true)
    public ContaCidadaoResponse conta() {
        return responderConta(eu());
    }

    @Transactional
    public ContaCidadaoResponse mudarTelefone(String telefone) {
        Cidadao c = eu();
        c.setTelefone(telefone == null || telefone.isBlank() ? null : telefone.trim());
        return responderConta(c);
    }

    @Transactional(readOnly = true)
    public List<ImpostoMunicipeResponse> impostos() {
        return meuRegistro().map(m -> impostos.listar(m.getId(), null, 0, 200).getContent()).orElse(List.of())
                .stream().peek(i -> i.setObservacao(null)).toList(); // anotação interna da prefeitura
    }

    @Transactional(readOnly = true)
    public List<ImovelCidadaoResponse> imoveis() {
        return meuRegistro().map(m -> imoveis.findByMunicipeIdOrderByInscricaoAsc(m.getId()).stream()
                .map(CidadaoService::responderImovel).toList()).orElse(List.of());
    }

    // ── Prefeitura ──────────────────────────────────────────────

    @Transactional(readOnly = true)
    public Page<CidadaoResponse> listar(String busca, boolean pendentes, int pagina) {
        String termo = busca == null ? "" : busca.trim().toLowerCase(Locale.ROOT).replaceAll("[%_\\\\]", "");
        String cpf = Cpf.numeros(termo);
        return cidadaos.buscar(acesso.meuMunicipio(), pendentes, termo, cpf.isEmpty() ? "-" : cpf,
                PageRequest.of(Math.max(pagina, 0), 20)).map(this::responder);
    }

    /** O servidor conferiu o documento da pessoa. */
    @Transactional
    public CidadaoResponse verificar(UUID id) {
        Cidadao c = daCidade(id);
        if (c.getConfirmadoEm() == null) throw new ConflitoException("A pessoa ainda não confirmou o e-mail");
        if (cidadaos.existsByMunicipioIdAndCpfAndVerificadoEmIsNotNullAndUsuarioIdNot(c.getMunicipioId(), c.getCpf(), id)) {
            throw new ConflitoException("Outra conta com este CPF já teve a identidade confirmada");
        }
        c.setVerificadoEm(LocalDateTime.now());
        c.setVerificadoPor(UsuarioAutenticado.atual().map(UsuarioAutenticado::getId).orElseThrow());
        return responder(cidadaos.saveAndFlush(c));
    }

    @Transactional
    public CidadaoResponse desfazerVerificacao(UUID id) {
        Cidadao c = daCidade(id);
        c.setVerificadoEm(null);
        c.setVerificadoPor(null);
        return responder(c);
    }

    @Transactional
    public CidadaoResponse mudarAcesso(UUID id, boolean ativo) {
        Cidadao c = daCidade(id);
        if (c.getConfirmadoEm() == null) throw new ConflitoException("A pessoa ainda não confirmou o e-mail");
        c.getUsuario().setAtivo(ativo);
        if (!ativo) codigos.deleteById(id);
        return responder(c);
    }

    // ── Apoio ───────────────────────────────────────────────────

    private Cidadao eu() {
        acesso.meuMunicipio();
        return UsuarioAutenticado.atual().flatMap(u -> cidadaos.findById(u.getId()))
                .orElseThrow(() -> new NaoEncontradoException("Cadastro não encontrado"));
    }

    private Cidadao daCidade(UUID id) {
        Cidadao c = cidadaos.findById(id).orElseThrow(() -> new NaoEncontradoException("Cadastro não encontrado"));
        acesso.exigir(c.getMunicipioId());
        return c;
    }

    /** Dados fiscais só depois da confirmação da identidade: o CPF digitado no cadastro não prova nada. */
    @Transactional(readOnly = true)
    public Optional<Municipe> meuRegistro() {
        Cidadao c = eu();
        if (c.getVerificadoEm() == null) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Confirme a sua identidade para ver estes dados");
        }
        return registro(c);
    }

    private Optional<Municipe> registro(Cidadao c) {
        return municipes.findByMunicipioIdAndCpf(c.getMunicipioId(), Cpf.formatar(c.getCpf()));
    }

    private ContaCidadaoResponse responderConta(Cidadao c) {
        boolean verificado = c.getVerificadoEm() != null;
        return new ContaCidadaoResponse(c.getUsuario().getNome(), c.getUsuario().getEmail(), Cpf.formatar(c.getCpf()),
                c.getDataNascimento(), c.getTelefone(), verificado, verificado && registro(c).isPresent());
    }

    private CidadaoResponse responder(Cidadao c) {
        Usuario u = c.getUsuario();
        Optional<Municipe> m = registro(c);
        return new CidadaoResponse(c.getUsuarioId(), u.getNome(), u.getEmail(), Cpf.formatar(c.getCpf()), c.getDataNascimento(),
                c.getTelefone(), u.getAtivo(), c.getVerificadoEm(), c.getCriadoEm(),
                m.map(Municipe::getNome).orElse(null), m.map(Municipe::getDataNascimento).orElse(null));
    }

    private static ImovelCidadaoResponse responderImovel(Imovel i) {
        String endereco = Stream.of(i.getLogradouro(), i.getNumero(), i.getComplemento())
                .filter(p -> p != null && !p.isBlank()).collect(Collectors.joining(", "));
        return new ImovelCidadaoResponse(i.getInscricao(), i.getTipo(), endereco, i.getBairro(), i.getAreaConstruida(),
                i.getValorVenal(), i.getIptuAnual(), i.getSituacao());
    }
}
