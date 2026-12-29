package br.com.primecidade360.service;

import br.com.primecidade360.config.CidadeInstalada;
import br.com.primecidade360.dto.CreateUsuarioRequest;
import br.com.primecidade360.entity.Municipio;
import br.com.primecidade360.repository.MunicipioRepository;
import br.com.primecidade360.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

/** Em um ambiente novo, convida por e-mail o primeiro administrador. Não faz nada se já houver um, mesmo pendente. */
@Component
@RequiredArgsConstructor
@Slf4j
public class PrimeiroAdministrador implements ApplicationRunner {

    private final CidadeInstalada cidade;
    private final MunicipioRepository municipios;
    private final UsuarioRepository usuarios;
    private final UsuarioService equipe;

    @Value("${app.admin.nome}")
    private String nome;
    @Value("${app.admin.email}")
    private String email;

    @Override
    public void run(ApplicationArguments args) {
        if (usuarios.countByMunicipioIdAndPerfilIn(cidade.getId(), UsuarioService.ADMIN_TIER) > 0) return;
        if (email.isBlank()) {
            log.warn("Este ambiente ainda não tem administrador. Preencha ADMIN_EMAIL e reinicie para enviar o convite");
            return;
        }
        Municipio m = municipios.findById(cidade.getId()).orElseThrow();
        CreateUsuarioRequest convite = new CreateUsuarioRequest();
        convite.setNome(nome.isBlank() ? "Administrador" : nome);
        convite.setEmail(email);
        convite.setPerfil("ADMIN");
        equipe.criar(convite, m.getId(), m.getNome(), m.getEstado());
    }
}
