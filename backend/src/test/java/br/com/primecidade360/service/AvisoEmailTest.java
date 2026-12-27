package br.com.primecidade360.service;

import br.com.primecidade360.entity.*;
import br.com.primecidade360.entity.Atendimento.Tipo;
import br.com.primecidade360.entity.AtendimentoAndamento.Acao;
import br.com.primecidade360.entity.EmailFila.Status;
import br.com.primecidade360.repository.EmailFilaRepository;
import jakarta.mail.Session;
import jakarta.mail.internet.AddressException;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;
import org.eclipse.angus.mail.smtp.SMTPAddressFailedException;
import org.junit.jupiter.api.*;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.mockito.ArgumentCaptor;
import org.springframework.mail.MailSendException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDate;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class AvisoEmailTest {

    private final EmailFilaRepository fila = mock(EmailFilaRepository.class);
    private final JavaMailSender smtp = mock(JavaMailSender.class);
    private final EmailService emails = new EmailService(smtp);
    private final AvisoCidadaoService avisos = new AvisoCidadaoService(fila, emails);
    private final EmailFilaAgendador agendador = new EmailFilaAgendador(fila, emails);

    @BeforeEach
    void preparar() {
        ReflectionTestUtils.setField(emails, "remetente", "noreply@x.br");
        ReflectionTestUtils.setField(emails, "baseUrl", "https://site.br");
        when(smtp.createMimeMessage()).thenAnswer(i -> new MimeMessage((Session) null));
        when(fila.reservar(any(), any())).thenReturn(1);
    }

    private static Atendimento pedido() {
        return Atendimento.builder().municipio(Municipio.builder().nome("Lagoa <b>").build()).tipo(Tipo.PROTOCOLO)
                .protocolo("PRO-2026-000001").chaveHash("hash").titulo("titulo sigiloso").descricao("texto sigiloso")
                .nome("Ana").email("Ana@X.br").prazo(LocalDate.of(2026, 3, 9)).build();
    }

    private EmailFila naFila(int tentativas) {
        EmailFila e = EmailFila.builder().id(UUID.randomUUID()).destinatario("ana@x.br").assunto("a").corpo("c")
                .tentativas(tentativas).build();
        when(fila.prontos(any(), any())).thenReturn(List.of(e));
        return e;
    }

    @Test
    void avisoLevaSoProtocoloPrefeituraESituacao() {
        avisos.avisar(pedido(), Acao.ABERTURA);
        ArgumentCaptor<EmailFila> salvo = ArgumentCaptor.forClass(EmailFila.class);
        verify(fila).save(salvo.capture());
        EmailFila e = salvo.getValue();
        assertEquals("ana@x.br", e.getDestinatario());
        assertEquals("Pedido registrado — PRO-2026-000001", e.getAssunto());
        assertTrue(e.getCorpo().contains("09/03/2026"));
        assertTrue(e.getCorpo().contains("https://site.br/app/atendimento"));
        assertTrue(e.getCorpo().contains("Lagoa &lt;b&gt;"));
        assertFalse(e.getCorpo().contains("sigiloso"));
        assertFalse(e.getCorpo().contains("hash"));
    }

    @ParameterizedTest
    @EnumSource(Acao.class)
    void acaoInternaOuDoCidadaoNaoGeraAviso(Acao acao) {
        boolean interna = EnumSet.of(Acao.ENCAMINHAR, Acao.NOTA_INTERNA, Acao.PRIORIZAR, Acao.MENSAGEM_CIDADAO).contains(acao);
        avisos.avisar(pedido(), acao);
        verify(fila, times(interna ? 0 : 1)).save(any());
    }

    @Test
    void naoAvisaAnonimoSemEmailNemDenunciaAntiga() {
        Atendimento anonimo = pedido();
        anonimo.setAnonimo(true);
        Atendimento semEmail = pedido();
        semEmail.setEmail(null);
        Atendimento antiga = pedido();
        antiga.setChaveHash(null);
        for (Atendimento a : List.of(anonimo, semEmail, antiga)) avisos.avisar(a, Acao.RESPONDER);
        verify(fila, never()).save(any());
    }

    @Test
    void limitaConfirmacoesParaOMesmoEndereco() {
        when(fila.countByDestinatarioAndAcaoAndCriadoEmAfter(eq("ana@x.br"), eq(Acao.ABERTURA), any())).thenReturn(3L);
        avisos.avisar(pedido(), Acao.ABERTURA);
        verify(fila, never()).save(any());
        avisos.avisar(pedido(), Acao.CONCLUIR);
        verify(fila).save(any());
    }

    @Test
    void enviaEMarcaComoEnviado() {
        EmailFila e = naFila(0);
        agendador.processar();
        verify(smtp).send(any(MimeMessage.class));
        verify(fila).registrarResultado(eq(e.getId()), eq(Status.ENVIADO), isNull(), any(), notNull());
    }

    @Test
    void naoEnviaOQueOutraInstanciaReservou() {
        naFila(0);
        when(fila.reservar(any(), any())).thenReturn(0);
        agendador.processar();
        verify(smtp, never()).send(any(MimeMessage.class));
    }

    @Test
    void falhaTemporariaVoltaParaAFilaAteOLimite() {
        doThrow(new MailSendException("conexão caiu")).when(smtp).send(any(MimeMessage.class));
        EmailFila primeira = naFila(0);
        agendador.processar();
        verify(fila).registrarResultado(eq(primeira.getId()), eq(Status.PENDENTE), any(), any(), isNull());
        EmailFila ultima = naFila(EmailFilaAgendador.MAX_TENTATIVAS - 1);
        agendador.processar();
        verify(fila).registrarResultado(eq(ultima.getId()), eq(Status.FALHOU), any(), any(), isNull());
    }

    @Test
    void recusaDefinitivaNaoERepetida() throws Exception {
        InternetAddress destino = new InternetAddress("ana@x.br");
        assertTrue(FalhaEnvio.definitiva(new MailSendException(Map.of(new Object(),
                new SMTPAddressFailedException(destino, "RCPT TO", 550, "não existe")))));
        assertFalse(FalhaEnvio.definitiva(new MailSendException(Map.of(new Object(),
                new SMTPAddressFailedException(destino, "RCPT TO", 451, "tente depois")))));
        assertTrue(FalhaEnvio.definitiva(new AddressException("inválido")));
    }
}
