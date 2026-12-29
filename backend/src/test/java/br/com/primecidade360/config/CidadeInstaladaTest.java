package br.com.primecidade360.config;

import br.com.primecidade360.entity.Municipio;
import br.com.primecidade360.entity.MunicipioIbge;
import br.com.primecidade360.entity.Usuario;
import br.com.primecidade360.repository.MunicipioIbgeRepository;
import br.com.primecidade360.repository.MunicipioRepository;
import br.com.primecidade360.repository.UsuarioRepository;
import br.com.primecidade360.security.UserDetailsServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class CidadeInstaladaTest {

    private static final String MAIRIPORA = "3528502";

    private final MunicipioRepository municipios = mock(MunicipioRepository.class);
    private final MunicipioIbgeRepository ibge = mock(MunicipioIbgeRepository.class);
    private final Municipio cidade = Municipio.builder().id(UUID.randomUUID()).nome("Mairiporã").estado("SP").build();

    private CidadeInstalada instalar(String codigo) {
        return new CidadeInstalada(codigo, false, municipios, ibge);
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "Mairiporã", "35285"})
    void semCidadeConfiguradaOAmbienteNaoInicia(String codigo) {
        assertThrows(IllegalStateException.class, () -> instalar(codigo));
    }

    @Test
    void codigoInexistenteNaoInicia() {
        assertThrows(IllegalStateException.class, () -> instalar("9999999"));
        verify(municipios, never()).save(any());
    }

    @Test
    void criaACidadeNaPrimeiraVezEDepoisReaproveita() {
        when(ibge.findById(MAIRIPORA)).thenReturn(Optional.of(MunicipioIbge.builder().nmMun("Mairiporã").siglaUf("SP").build()));
        when(municipios.save(any())).thenReturn(cidade);
        assertEquals(cidade.getId(), instalar(MAIRIPORA).getId());

        when(municipios.findByCodigoIbge(MAIRIPORA)).thenReturn(Optional.of(cidade));
        assertEquals(cidade.getId(), instalar(MAIRIPORA).getId());
        verify(municipios, times(1)).save(any());
    }

    @Test
    void contaDeOutraCidadeNaoEntra() {
        when(municipios.findByCodigoIbge(MAIRIPORA)).thenReturn(Optional.of(cidade));
        UsuarioRepository usuarios = mock(UsuarioRepository.class);
        var servico = new UserDetailsServiceImpl(usuarios, instalar(MAIRIPORA));
        Usuario daqui = Usuario.builder().id(UUID.randomUUID()).email("a@x.br").senhaHash("x").ativo(true).perfil(Usuario.Perfil.ADMIN)
                .municipio(cidade).build();
        Usuario deFora = Usuario.builder().id(UUID.randomUUID()).email("b@x.br").senhaHash("x").ativo(true).perfil(Usuario.Perfil.ADMIN)
                .municipio(Municipio.builder().id(UUID.randomUUID()).build()).build();
        when(usuarios.findById(daqui.getId())).thenReturn(Optional.of(daqui));
        when(usuarios.findById(deFora.getId())).thenReturn(Optional.of(deFora));
        String id = daqui.getId().toString();
        assertEquals(id, servico.loadUserByUsername(id).getUsername());
        assertThrows(UsernameNotFoundException.class, () -> servico.loadUserByUsername(deFora.getId().toString()));
        assertThrows(UsernameNotFoundException.class, () -> servico.loadUserByUsername("a@x.br"), "sessão antiga, pelo e-mail");
        daqui.setAtivo(false);
        assertThrows(UsernameNotFoundException.class, () -> servico.loadUserByUsername(id), "bloqueada perde o acesso na hora");
    }
}
