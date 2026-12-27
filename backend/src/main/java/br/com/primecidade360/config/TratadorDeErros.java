package br.com.primecidade360.config;

import br.com.primecidade360.service.ConflitoException;
import br.com.primecidade360.service.NaoEncontradoException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.lang.NonNull;
import org.springframework.lang.Nullable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import java.util.Map;
import java.util.stream.Collectors;

/** Toda falha da API responde {"erro": "mensagem para o usuário"}, sem expor detalhes internos. */
@RestControllerAdvice
@Slf4j
public class TratadorDeErros extends ResponseEntityExceptionHandler {

    @ExceptionHandler(NaoEncontradoException.class)
    ResponseEntity<Object> naoEncontrado(NaoEncontradoException e) {
        return resposta(HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler(ConflitoException.class)
    ResponseEntity<Object> conflito(ConflitoException e) {
        return resposta(HttpStatus.CONFLICT, e.getMessage());
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    ResponseEntity<Object> integridade(DataIntegrityViolationException e) {
        log.warn("Violação de integridade: {}", e.getMostSpecificCause().getMessage());
        return resposta(HttpStatus.CONFLICT, "Os dados estão duplicados, incompletos ou vinculados a outro registro");
    }

    @ExceptionHandler(AccessDeniedException.class)
    ResponseEntity<Object> semPermissao(AccessDeniedException e) {
        return resposta(HttpStatus.FORBIDDEN, "Você não tem permissão para esta operação");
    }

    @ExceptionHandler(AuthenticationException.class)
    ResponseEntity<Object> naoAutenticado(AuthenticationException e) {
        return resposta(HttpStatus.UNAUTHORIZED, "E-mail ou senha inválidos");
    }

    @ExceptionHandler(Exception.class)
    ResponseEntity<Object> inesperado(Exception e) {
        log.error("Erro inesperado", e);
        return resposta(HttpStatus.INTERNAL_SERVER_ERROR, "Erro interno. Tente novamente em instantes");
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            @NonNull MethodArgumentNotValidException e, @NonNull HttpHeaders headers,
            @NonNull HttpStatusCode status, @NonNull WebRequest request) {
        String mensagem = e.getBindingResult().getFieldErrors().stream()
                .map(TratadorDeErros::descrever).distinct().sorted().collect(Collectors.joining("; "));
        return resposta(status, mensagem.isBlank() ? "Dados inválidos" : mensagem);
    }

    /** Demais erros do próprio Spring: parâmetro ausente, JSON inválido, rota inexistente etc. */
    @Override
    protected ResponseEntity<Object> handleExceptionInternal(
            @NonNull Exception e, @Nullable Object body, @NonNull HttpHeaders headers,
            @NonNull HttpStatusCode status, @NonNull WebRequest request) {
        if (e instanceof ResponseStatusException rse && rse.getReason() != null) {
            return resposta(status, rse.getReason());
        }
        if (status.value() == 413) return resposta(status, "Arquivo muito grande. Cada um pode ter até 5 MB");
        return resposta(status, status.value() == 404 ? "Recurso não encontrado" : "Requisição inválida");
    }

    private static String descrever(FieldError erro) {
        String mensagem = erro.getDefaultMessage();
        if (mensagem == null) return erro.getField() + " inválido";
        // Mensagens padrão ("não deve estar em branco") começam em minúscula e precisam do nome do campo
        return Character.isUpperCase(mensagem.charAt(0)) ? mensagem : erro.getField() + ": " + mensagem;
    }

    private static ResponseEntity<Object> resposta(HttpStatusCode status, String mensagem) {
        return ResponseEntity.status(status).body(Map.of("erro", mensagem));
    }
}
