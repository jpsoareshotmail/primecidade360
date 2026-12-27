package br.com.primecidade360.service;

import br.com.primecidade360.dto.BoletoEmailRequest;
import br.com.primecidade360.entity.*;
import br.com.primecidade360.repository.ImpostoEmpresaRepository;
import br.com.primecidade360.repository.ImpostoMunicipeRepository;
import br.com.primecidade360.security.AcessoMunicipio;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.mail.MailSendException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class BoletoServiceTest {

    private final ImpostoMunicipeRepository impostos = mock(ImpostoMunicipeRepository.class);
    private final JavaMailSender mail = mock(JavaMailSender.class);
    private final BoletoService service = new BoletoService(
            impostos, mock(ImpostoEmpresaRepository.class), mail, mock(AcessoMunicipio.class));
    private final UUID id = UUID.randomUUID();
    private ImpostoMunicipe imposto;

    @BeforeEach
    void preparar() {
        Municipio cidade = Municipio.builder().id(UUID.randomUUID()).nome("A").build();
        imposto = ImpostoMunicipe.builder().id(id).municipio(cidade).status("PENDENTE").tipo("IPTU")
                .municipe(Municipe.builder().nome("Ana").municipio(cidade).build())
                .vencimento(LocalDate.now()).valor(BigDecimal.TEN).build();
        when(impostos.findById(id)).thenReturn(Optional.of(imposto));
        ReflectionTestUtils.setField(service, "remetente", "x@x.br");
    }

    private BoletoEmailRequest pedido(String email) {
        BoletoEmailRequest req = new BoletoEmailRequest();
        req.setImpostoId(id);
        req.setOrigem("PF");
        req.setEmail(email);
        return req;
    }

    @Test
    void documentoAvisaQueNaoServeParaPagamento() {
        assertTrue(service.gerarBoleto(id, "PF").getAviso().contains("sem valor para pagamento"));
    }

    @Test
    void naoEmiteParaImpostoPago() {
        imposto.setStatus("PAGO");
        assertThrows(ConflitoException.class, () -> service.gerarBoleto(id, "PF"));
    }

    @Test
    void falhaNoEnvioNaoEhInformadaComoSucesso() {
        when(mail.createMimeMessage()).thenReturn(new MimeMessage((Session) null));
        doThrow(new MailSendException("fora")).when(mail).send(any(MimeMessage.class));
        var erro = assertThrows(ResponseStatusException.class, () -> service.enviarEmail(pedido("ana@x.br")));
        assertEquals(HttpStatus.BAD_GATEWAY, erro.getStatusCode());
    }

    @Test
    void exigeEmailDeDestino() {
        var erro = assertThrows(ResponseStatusException.class, () -> service.enviarEmail(pedido("")));
        assertEquals(HttpStatus.BAD_REQUEST, erro.getStatusCode());
    }
}
