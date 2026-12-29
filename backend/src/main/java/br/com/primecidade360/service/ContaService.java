package br.com.primecidade360.service;

import br.com.primecidade360.config.CidadeInstalada;
import br.com.primecidade360.dto.CadastroCidadaoRequest;
import br.com.primecidade360.entity.*;
import br.com.primecidade360.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.Optional;
import java.util.UUID;

/**
 * Cadastro do cidadão e troca de senha. A senha só é criada com o código enviado ao e-mail, então ninguém abre
 * conta no e-mail de outra pessoa. As respostas não revelam se um e-mail ou CPF já tem conta.
 */
@Service
@RequiredArgsConstructor
public class ContaService {

    static final String VERSAO_AVISO = "1.0";
    private static final int MINUTOS_DO_CODIGO = 15;
    private static final int SEGUNDOS_ENTRE_ENVIOS = 60;
    private static final int MAX_TENTATIVAS = 5;
    private static final int MAX_ENVIOS_POR_DIA = 10;
    private static final SecureRandom SORTEIO = new SecureRandom();

    private final UsuarioRepository usuarios;
    private final CidadaoRepository cidadaos;
    private final CodigoSenhaRepository codigos;
    private final AceiteTermosRepository aceites;
    private final MunicipioRepository municipios;
    private final MunicipeRepository municipes;
    private final PasswordEncoder codificador;
    private final EmailService email;
    private final CidadeInstalada cidade;

    public static boolean senhaForte(String senha) {
        return senha.length() >= 8 && senha.length() <= 72 // limite do BCrypt
                && senha.matches("(?s).*[A-Z].*") && senha.matches("(?s).*[a-z].*")
                && senha.matches("(?s).*\\d.*") && senha.matches("(?s).*[^A-Za-z0-9].*");
    }

    @Transactional
    public void cadastrar(CadastroCidadaoRequest r, String ip, String navegador) {
        String cpf = Cpf.numeros(r.cpf());
        if (!Cpf.valido(cpf)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "CPF inválido. Confira os números");
        String endereco = r.email().trim().toLowerCase();

        // A conta de servidor com o mesmo e-mail é outra, e não muda
        Optional<Usuario> existente = usuarios.conta(endereco, true);
        if (existente.isPresent() && !pendente(existente.get())) {
            enviarCodigo(existente.get()); // já tem conta: recebe o código para trocar a senha
            return;
        }
        Usuario u = existente.orElseGet(() -> Usuario.builder().email(endereco).perfil(Usuario.Perfil.CIDADAO).ativo(false)
                .senhaHash(codificador.encode(UUID.randomUUID().toString()))
                .municipio(municipios.getReferenceById(cidade.getId())).build());
        u.setNome(r.nome().trim());
        usuarios.save(u);

        Cidadao c = cidadaos.findById(u.getId())
                .orElseGet(() -> Cidadao.builder().usuarioId(u.getId()).municipioId(cidade.getId()).build());
        c.setCpf(cpf);
        c.setDataNascimento(r.dataNascimento());
        c.setTelefone(r.telefone() == null || r.telefone().isBlank() ? null : r.telefone().trim());
        cidadaos.save(c);
        aceites.save(AceiteTermos.builder().usuario(u).versao(VERSAO_AVISO).ip(ip).userAgent(navegador).build());
        enviarCodigo(u);
    }

    /** Esqueci a senha, ou não recebi o código do cadastro. Vale também para a equipe da prefeitura. */
    @Transactional
    public void pedirCodigo(String endereco, boolean cidadao) {
        usuarios.conta(endereco.trim().toLowerCase(), cidadao).ifPresent(this::enviarCodigo);
    }

    /** Tentou entrar sem ter concluído o cadastro: recebe outro código. Falso se a conta não está nessa situação. */
    @Transactional
    public boolean retomarCadastro(String endereco) {
        Optional<Usuario> u = usuarios.conta(endereco.trim().toLowerCase(), true).filter(this::pendente);
        u.ifPresent(this::enviarCodigo);
        return u.isPresent();
    }

    /** O erro não desfaz a contagem de tentativas. */
    @Transactional(noRollbackFor = ResponseStatusException.class)
    public void definirSenha(String endereco, String codigo, String senha, boolean cidadao) {
        exigirSenhaForte(senha);
        Usuario u = usuarios.conta(endereco.trim().toLowerCase(), cidadao).orElseThrow(ContaService::codigoInvalido);
        if (codigos.contarTentativa(u.getId(), MAX_TENTATIVAS, LocalDateTime.now()) == 0) throw codigoInvalido();
        CodigoSenha enviado = codigos.findById(u.getId())
                .filter(c -> c.getCodigo().equals(resumo(u.getId(), codigo.trim())))
                .orElseThrow(ContaService::codigoInvalido);
        if (!u.getAtivo()) {
            if (!pendente(u)) throw codigoInvalido(); // conta bloqueada pela prefeitura
            Cidadao c = cidadaos.findById(u.getId()).orElseThrow();
            c.setConfirmadoEm(LocalDateTime.now());
            verificarPeloRegistro(c, u);
            u.setAtivo(true);
        }
        u.setSenhaHash(codificador.encode(senha));
        codigos.delete(enviado);
    }

    /** Quem já está conectado troca a própria senha informando a atual. */
    @Transactional
    public void trocarSenha(UUID usuarioId, String atual, String nova) {
        Usuario u = usuarios.findById(usuarioId).orElseThrow();
        if (!codificador.matches(atual, u.getSenhaHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A senha atual está incorreta");
        }
        exigirSenhaForte(nova);
        if (nova.equals(atual)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A nova senha deve ser diferente da atual");
        u.setSenhaHash(codificador.encode(nova));
        codigos.findById(usuarioId).ifPresent(codigos::delete);
    }

    // ── Apoio ───────────────────────────────────────────────────

    private static void exigirSenhaForte(String senha) {
        if (!senhaForte(senha)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "A senha deve ter de 8 a 72 caracteres, com letra maiúscula, minúscula, número e símbolo");
        }
    }

    /** Cadastro do site que ainda não confirmou o e-mail. */
    private boolean pendente(Usuario u) {
        return !u.getAtivo() && u.getPerfil() == Usuario.Perfil.CIDADAO
                && cidadaos.findById(u.getId()).filter(c -> c.getConfirmadoEm() == null).isPresent();
    }

    /** CPF, nascimento e e-mail iguais aos do registro municipal: o e-mail acabou de ser comprovado pelo código. */
    private void verificarPeloRegistro(Cidadao c, Usuario u) {
        municipes.findByMunicipioIdAndCpf(c.getMunicipioId(), Cpf.formatar(c.getCpf()))
                .filter(m -> m.isAtivo() && m.getEmail() != null && m.getEmail().trim().equalsIgnoreCase(u.getEmail()))
                .filter(m -> c.getDataNascimento().equals(m.getDataNascimento()))
                .filter(m -> !cidadaos.existsByMunicipioIdAndCpfAndVerificadoEmIsNotNullAndUsuarioIdNot(
                        c.getMunicipioId(), c.getCpf(), c.getUsuarioId()))
                .ifPresent(m -> c.setVerificadoEm(LocalDateTime.now()));
    }

    private void enviarCodigo(Usuario u) {
        if (u.getMunicipio() == null || !cidade.eh(u.getMunicipio().getId())) return;
        boolean nova = pendente(u);
        if (!u.getAtivo() && !nova) return; // convite da equipe tem link próprio; conta bloqueada não recebe
        LocalDateTime agora = LocalDateTime.now();
        CodigoSenha anterior = codigos.findById(u.getId()).orElse(null);
        if (anterior != null && anterior.getCriadoEm().isAfter(agora.minusSeconds(SEGUNDOS_ENTRE_ENVIOS))) return;
        boolean mesmoDia = anterior != null && anterior.getPrimeiroEnvio().isAfter(agora.minusDays(1));
        if (mesmoDia && anterior.getEnvios() >= MAX_ENVIOS_POR_DIA) return;

        String codigo = "%06d".formatted(SORTEIO.nextInt(1_000_000));
        codigos.save(CodigoSenha.builder().usuarioId(u.getId()).codigo(resumo(u.getId(), codigo))
                .criadoEm(agora).expiraEm(agora.plusMinutes(MINUTOS_DO_CODIGO))
                .envios(mesmoDia ? anterior.getEnvios() + 1 : 1).primeiroEnvio(mesmoDia ? anterior.getPrimeiroEnvio() : agora).build());
        email.enviarCodigoSenha(u.getEmail(), u.getNome(), u.getMunicipio().getNome(), codigo, MINUTOS_DO_CODIGO, nova);
    }

    /** A mesma resposta para e-mail sem conta, código errado, vencido ou com tentativas esgotadas. */
    private static ResponseStatusException codigoInvalido() {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, "Código incorreto ou vencido. Confira o e-mail ou peça outro código");
    }

    static String resumo(UUID usuarioId, String codigo) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
                    .digest((usuarioId + ":" + codigo).getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
