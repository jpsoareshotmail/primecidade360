package br.com.primecidade360.service;

import br.com.primecidade360.dto.AndamentoRequest;
import br.com.primecidade360.dto.AtendimentoRequest;
import br.com.primecidade360.dto.AtendimentoResponse;
import br.com.primecidade360.dto.AtendimentoResumoResponse;
import br.com.primecidade360.entity.*;
import br.com.primecidade360.entity.Atendimento.Status;
import br.com.primecidade360.entity.Atendimento.Tipo;
import br.com.primecidade360.entity.AtendimentoAndamento.Acao;
import br.com.primecidade360.repository.*;
import br.com.primecidade360.security.AcessoMunicipio;
import br.com.primecidade360.security.UsuarioAutenticado;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AtendimentoService {

    /** Sem 0/O e 1/I/L, que confundem quem copia o código à mão. */
    private static final String ALFABETO_CHAVE = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
    private static final int DIAS_VENCENDO = 5;
    private static final SecureRandom SORTEIO = new SecureRandom();

    private final AtendimentoRepository atendimentos;
    private final AtendimentoAndamentoRepository andamentos;
    private final AtendimentoAnexoRepository anexos;
    private final MunicipioRepository municipios;
    private final UsuarioRepository usuarios;
    private final SetorService setorService;
    private final AnexoService anexoService;
    private final AvisoCidadaoService avisoService;
    private final AcessoMunicipio acesso;
    private final PasswordEncoder codificador;

    public record Arquivo(String nome, String tipo, byte[] conteudo) {}

    // ── Cidadão ─────────────────────────────────────────────────

    @Transactional
    public AtendimentoResponse abrir(AtendimentoRequest req, List<MultipartFile> arquivos) {
        acesso.exigirPublico(req.municipioId());
        Municipio municipio = municipios.findById(req.municipioId())
                .orElseThrow(() -> new NaoEncontradoException("Município não encontrado"));
        validarIdentificacao(req);

        String chave = gerarChave();
        Atendimento a = Atendimento.builder()
                .municipio(municipio)
                .protocolo(gerarProtocolo(req.tipo()))
                .chaveHash(codificador.encode(chave))
                .tipo(req.tipo())
                .assunto(req.assunto().trim())
                .titulo(req.titulo().trim())
                .descricao(req.descricao().trim())
                .prazo(LocalDate.now().plusDays(req.tipo().getPrazoDias()))
                .anonimo(req.anonimo())
                .build();
        if (!req.anonimo()) { // no anônimo, nada que identifique a pessoa é guardado
            a.setNome(limpar(req.nome()));
            a.setDocumento(limpar(req.documento()));
            a.setEmail(limpar(req.email()));
            a.setTelefone(limpar(req.telefone()));
            UsuarioAutenticado.atual().filter(u -> u.getPerfil() == Usuario.Perfil.CIDADAO)
                    .ifPresent(u -> a.setUsuario(usuarios.getReferenceById(u.getId())));
        }
        atendimentos.save(a);
        registrar(a, Acao.ABERTURA, null, true, null, arquivos);

        AtendimentoResponse resposta = detalhar(a, false);
        resposta.setChave(chave);
        return resposta;
    }

    @Transactional(readOnly = true)
    public AtendimentoResponse consultar(String protocolo, String chave) {
        Atendimento a = porProtocolo(protocolo);
        if (podeVerTudo(a, chave) || a.getChaveHash() == null) {
            AtendimentoResponse resposta = detalhar(a, false);
            resposta.setPodeResponder(podeVerTudo(a, chave) && !a.getStatus().isFinal());
            return resposta;
        }
        return AtendimentoResponse.builder()
                .protocolo(a.getProtocolo()).tipo(a.getTipo()).status(a.getStatus()).prazo(a.getPrazo())
                .municipioNome(a.getMunicipio().getNome()).criadoEm(a.getCriadoEm()).concluidoEm(a.getConcluidoEm())
                .restrito(true).build();
    }

    @Transactional
    public AtendimentoResponse enviarMensagem(String protocolo, String chave, String texto, List<MultipartFile> arquivos) {
        Atendimento a = atendimentos.travar(porProtocolo(protocolo).getId()).orElseThrow();
        exigirAcessoDoCidadao(a, chave);
        if (a.getStatus().isFinal()) throw new ConflitoException("Este pedido já foi encerrado. Abra um novo pedido");
        if (a.getStatus() == Status.AGUARDANDO_CIDADAO) a.setStatus(Status.EM_ANDAMENTO);
        registrar(a, Acao.MENSAGEM_CIDADAO, exigirTexto(texto, "Escreva a mensagem"), true, null, arquivos);
        return consultar(protocolo, chave);
    }

    @Transactional(readOnly = true)
    public Arquivo baixarComoCidadao(String protocolo, String chave, UUID anexoId) {
        Atendimento a = porProtocolo(protocolo);
        exigirAcessoDoCidadao(a, chave);
        AtendimentoAnexo anexo = anexoDe(a, anexoId);
        if (!anexo.getAndamento().getPublico()) throw new NaoEncontradoException("Arquivo não encontrado");
        return new Arquivo(anexo.getNome(), anexo.getTipo(), anexo.getConteudo());
    }

    @Transactional(readOnly = true)
    public List<AtendimentoResponse> meus() {
        UUID usuarioId = UsuarioAutenticado.atual().map(UsuarioAutenticado::getId).orElseThrow();
        return atendimentos.findByUsuarioIdOrderByCriadoEmDesc(usuarioId).stream().map(this::resumir).toList();
    }

    // ── Prefeitura ──────────────────────────────────────────────

    @Transactional(readOnly = true)
    public Page<AtendimentoResponse> listar(UUID municipioId, Tipo tipo, Status status, UUID setorId, String situacao,
                                            String busca, int pagina) {
        acesso.exigir(municipioId);
        LocalDate hoje = LocalDate.now();
        return atendimentos.findAll((raiz, consulta, cb) -> {
            List<Predicate> filtros = new ArrayList<>();
            filtros.add(cb.equal(raiz.get("municipio").get("id"), municipioId));
            if (tipo != null) filtros.add(cb.equal(raiz.get("tipo"), tipo));
            if (status != null) filtros.add(cb.equal(raiz.get("status"), status));
            if (setorId != null) filtros.add(cb.equal(raiz.get("setor").get("id"), setorId));
            Predicate pendente = raiz.get("status").in(Status.CONCLUIDO, Status.ARQUIVADO).not();
            if ("PENDENTES".equals(situacao)) filtros.add(pendente);
            if ("VENCIDOS".equals(situacao)) {
                filtros.add(pendente);
                filtros.add(cb.lessThan(raiz.get("prazo"), hoje));
            }
            if ("VENCENDO".equals(situacao)) {
                filtros.add(pendente);
                filtros.add(cb.between(raiz.get("prazo"), hoje, hoje.plusDays(DIAS_VENCENDO)));
            }
            if (busca != null && !busca.isBlank()) {
                String termo = "%" + busca.trim().toLowerCase().replaceAll("([\\\\%_])", "\\\\$1") + "%";
                filtros.add(cb.or(
                        cb.like(cb.lower(raiz.get("protocolo")), termo, '\\'),
                        cb.like(cb.lower(raiz.get("titulo")), termo, '\\'),
                        cb.like(cb.lower(raiz.get("nome")), termo, '\\')));
            }
            return cb.and(filtros.toArray(Predicate[]::new));
        }, PageRequest.of(Math.max(pagina, 0), 20, Sort.by("prazo").and(Sort.by("criadoEm")))).map(this::resumir);
    }

    @Transactional(readOnly = true)
    public AtendimentoResumoResponse resumo(UUID municipioId) {
        acesso.exigir(municipioId);
        LocalDate hoje = LocalDate.now();
        Map<String, Long> porStatus = agrupar(atendimentos.contarPorStatus(municipioId));
        long total = porStatus.values().stream().mapToLong(Long::longValue).sum();
        long finalizados = porStatus.getOrDefault("CONCLUIDO", 0L) + porStatus.getOrDefault("ARQUIVADO", 0L);
        return new AtendimentoResumoResponse(total, total - finalizados,
                atendimentos.contarPendentesComPrazo(municipioId, LocalDate.of(1900, 1, 1), hoje.minusDays(1)),
                atendimentos.contarPendentesComPrazo(municipioId, hoje, hoje.plusDays(DIAS_VENCENDO)),
                atendimentos.contarConcluidosDesde(municipioId, hoje.withDayOfMonth(1).atStartOfDay()),
                porStatus, agrupar(atendimentos.contarPorAssunto(municipioId)));
    }

    @Transactional(readOnly = true)
    public AtendimentoResponse buscar(UUID id) {
        return detalhar(daPrefeitura(atendimentos.findById(id)), true);
    }

    @Transactional(readOnly = true)
    public Arquivo baixarComoPrefeitura(UUID id, UUID anexoId) {
        AtendimentoAnexo anexo = anexoDe(daPrefeitura(atendimentos.findById(id)), anexoId);
        return new Arquivo(anexo.getNome(), anexo.getTipo(), anexo.getConteudo());
    }

    @Transactional
    public AtendimentoResponse movimentar(UUID id, AndamentoRequest req, List<MultipartFile> arquivos) {
        Atendimento a = daPrefeitura(atendimentos.travar(id));
        Acao acao = req.acao();
        if (a.getStatus().isFinal() && acao != Acao.REABRIR && acao != Acao.NOTA_INTERNA) {
            throw new ConflitoException("Este pedido está encerrado. Reabra antes de continuar");
        }
        String comentario = limpar(req.comentario());
        String setorNome = null;
        boolean publico = true;

        switch (acao) {
            case ENCAMINHAR -> {
                if (req.setorId() == null) throw invalido("Escolha o setor de destino");
                Setor setor = setorService.buscar(req.setorId());
                if (!setor.getAtivo()) throw invalido("Este setor está desativado");
                a.setSetor(setor);
                if (a.getStatus() == Status.ABERTO) a.setStatus(Status.EM_ANALISE);
                setorNome = setor.getNome();
                publico = false; // o cidadão vê o encaminhamento, mas não o despacho interno
            }
            case RESPONDER -> {
                exigirTexto(comentario, "Escreva a resposta ao cidadão");
                a.setStatus(Status.EM_ANDAMENTO);
            }
            case PEDIR_INFORMACAO -> {
                exigirTexto(comentario, "Explique o que o cidadão precisa informar");
                a.setStatus(Status.AGUARDANDO_CIDADAO);
            }
            case NOTA_INTERNA -> {
                exigirTexto(comentario, "Escreva a nota");
                publico = false;
            }
            case PRIORIZAR -> {
                if (req.prioridade() == null) throw invalido("Escolha a prioridade");
                a.setPrioridade(req.prioridade());
                comentario = "Prioridade: " + req.prioridade() + (comentario == null ? "" : ". " + comentario);
                publico = false;
            }
            case PRORROGAR -> {
                exigirTexto(comentario, "A prorrogação precisa de justificativa");
                if (a.getProrrogado()) throw new ConflitoException("O prazo só pode ser prorrogado uma vez");
                if (a.getPrazo().isBefore(LocalDate.now())) {
                    throw new ConflitoException("O prazo já venceu e não pode mais ser prorrogado");
                }
                a.setPrazo(a.getPrazo().plusDays(a.getTipo().getProrrogacaoDias()));
                a.setProrrogado(true);
            }
            case CONCLUIR -> {
                exigirTexto(comentario, "Escreva a resposta final ao cidadão");
                if (req.resultado() == null) throw invalido("Informe se o pedido foi atendido");
                a.setResultado(req.resultado());
                a.setStatus(Status.CONCLUIDO);
                a.setConcluidoEm(LocalDateTime.now());
            }
            case ARQUIVAR -> {
                exigirTexto(comentario, "O arquivamento precisa de justificativa");
                a.setStatus(Status.ARQUIVADO);
                a.setConcluidoEm(LocalDateTime.now());
            }
            case REABRIR -> {
                if (!a.getStatus().isFinal()) throw new ConflitoException("Este pedido já está em andamento");
                exigirTexto(comentario, "A reabertura precisa de justificativa");
                a.setStatus(Status.EM_ANDAMENTO);
                a.setResultado(null);
                a.setConcluidoEm(null);
            }
            default -> throw invalido("Ação não permitida");
        }
        registrar(a, acao, comentario, publico, setorNome, arquivos);
        return detalhar(a, true);
    }

    // ── Apoio ───────────────────────────────────────────────────

    private void registrar(Atendimento a, Acao acao, String comentario, boolean publico, String setorNome,
                           List<MultipartFile> arquivos) {
        // Pedido anônimo feito por quem está logado não pode revelar a conta no histórico
        boolean peloCidadao = acao == Acao.ABERTURA || acao == Acao.MENSAGEM_CIDADAO;
        Usuario autor = peloCidadao ? a.getUsuario()
                : UsuarioAutenticado.atual().map(u -> usuarios.getReferenceById(u.getId())).orElse(null);
        AtendimentoAndamento andamento = andamentos.save(AtendimentoAndamento.builder()
                .atendimento(a).acao(acao).status(a.getStatus()).comentario(comentario).publico(publico)
                .setorNome(setorNome).usuario(autor).build());
        anexoService.guardar(a, andamento, arquivos);
        avisoService.avisar(a, acao);
        atendimentos.flush();
    }

    private Atendimento porProtocolo(String protocolo) {
        return atendimentos.findByProtocolo(protocolo.trim().toUpperCase()).filter(a -> acesso.daCidade(a.getMunicipio()))
                .orElseThrow(() -> new NaoEncontradoException("Protocolo não encontrado"));
    }

    private Atendimento daPrefeitura(Optional<Atendimento> encontrado) {
        Atendimento a = encontrado.orElseThrow(() -> new NaoEncontradoException("Atendimento não encontrado"));
        acesso.exigir(a.getMunicipio());
        return a;
    }

    private AtendimentoAnexo anexoDe(Atendimento a, UUID anexoId) {
        return anexos.findById(anexoId).filter(x -> x.getAtendimento().getId().equals(a.getId()))
                .orElseThrow(() -> new NaoEncontradoException("Arquivo não encontrado"));
    }

    /** Tem acesso completo quem abriu o pedido logado ou informou o código de acesso correto. */
    private boolean podeVerTudo(Atendimento a, String chave) {
        if (a.getUsuario() != null && UsuarioAutenticado.atual()
                .filter(u -> a.getUsuario().getId().equals(u.getId())).isPresent()) {
            return true;
        }
        if (chave == null || chave.isBlank() || a.getChaveHash() == null) return false;
        if (!codificador.matches(chave.replaceAll("[\\s-]", "").toUpperCase(), a.getChaveHash())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Código de acesso incorreto");
        }
        return true;
    }

    private void exigirAcessoDoCidadao(Atendimento a, String chave) {
        if (!podeVerTudo(a, chave)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Informe o código de acesso do pedido");
        }
    }

    private static void validarIdentificacao(AtendimentoRequest req) {
        if (req.anonimo()) {
            if (req.tipo() != Tipo.OUVIDORIA) throw invalido("Só a ouvidoria aceita manifestação anônima");
            return;
        }
        if (req.tipo() == Tipo.OUVIDORIA) return;
        if (limpar(req.nome()) == null) throw invalido("Informe o seu nome");
        if (limpar(req.email()) == null && limpar(req.telefone()) == null) {
            throw invalido("Informe um e-mail ou telefone para contato");
        }
        if (req.tipo() == Tipo.ESIC && limpar(req.documento()) == null) {
            throw invalido("Informe um documento de identificação");
        }
    }

    private AtendimentoResponse detalhar(Atendimento a, boolean interno) {
        Map<UUID, List<AtendimentoResponse.Anexo>> arquivos = anexos.listar(a.getId()).stream().collect(Collectors.groupingBy(
                AtendimentoAnexoRepository.Resumo::andamentoId,
                Collectors.mapping(x -> new AtendimentoResponse.Anexo(x.id(), x.nome(), x.tipo(), x.tamanho()), Collectors.toList())));

        AtendimentoResponse r = resumir(a);
        r.setDescricao(a.getDescricao());
        r.setAndamentos(andamentos.findByAtendimentoIdOrderByCriadoEmAsc(a.getId()).stream()
                .filter(m -> interno || m.getPublico() || m.getAcao() == Acao.ENCAMINHAR)
                .map(m -> {
                    boolean visivel = interno || m.getPublico();
                    return new AtendimentoResponse.Andamento(m.getId(), m.getAcao(), m.getStatus(), m.getSetorNome(),
                            visivel ? m.getComentario() : null, m.getPublico(),
                            interno && m.getUsuario() != null ? m.getUsuario().getNome() : null,
                            m.getCriadoEm(), visivel ? arquivos.getOrDefault(m.getId(), List.of()) : List.of());
                }).toList());
        if (interno) {
            r.setDocumento(a.getDocumento());
            r.setEmail(a.getEmail());
            r.setTelefone(a.getTelefone());
        } else {
            // Prioridade e identidade são informações internas; denúncias antigas são consultadas só pelo protocolo
            r.setId(null);
            r.setNome(null);
            r.setPrioridade(null);
        }
        return r;
    }

    private AtendimentoResponse resumir(Atendimento a) {
        return AtendimentoResponse.builder()
                .id(a.getId()).protocolo(a.getProtocolo()).municipioNome(a.getMunicipio().getNome())
                .tipo(a.getTipo()).assunto(a.getAssunto()).titulo(a.getTitulo()).status(a.getStatus())
                .prioridade(a.getPrioridade()).resultado(a.getResultado()).prazo(a.getPrazo()).prorrogado(a.getProrrogado())
                .setorId(a.getSetor() != null ? a.getSetor().getId() : null)
                .setorNome(a.getSetor() != null ? a.getSetor().getNome() : null)
                .bairroNome(a.getBairro() != null ? a.getBairro().getNome() : null)
                .anonimo(a.getAnonimo()).nome(a.getNome())
                .criadoEm(a.getCriadoEm()).concluidoEm(a.getConcluidoEm()).build();
    }

    private String gerarProtocolo(Tipo tipo) {
        String protocolo;
        do {
            protocolo = "%s-%d-%06d".formatted(tipo.getPrefixo(), LocalDate.now().getYear(), SORTEIO.nextInt(1_000_000));
        } while (atendimentos.existsByProtocolo(protocolo));
        return protocolo;
    }

    private static String gerarChave() {
        return SORTEIO.ints(8, 0, ALFABETO_CHAVE.length()).mapToObj(i -> String.valueOf(ALFABETO_CHAVE.charAt(i)))
                .collect(Collectors.joining());
    }

    private static Map<String, Long> agrupar(List<Object[]> linhas) {
        Map<String, Long> mapa = new TreeMap<>();
        linhas.forEach(l -> mapa.put(String.valueOf(l[0]), (Long) l[1]));
        return mapa;
    }

    private static String limpar(String texto) {
        return texto == null || texto.isBlank() ? null : texto.trim();
    }

    private static String exigirTexto(String texto, String mensagem) {
        if (limpar(texto) == null) throw invalido(mensagem);
        return limpar(texto);
    }

    private static ResponseStatusException invalido(String mensagem) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, mensagem);
    }
}
