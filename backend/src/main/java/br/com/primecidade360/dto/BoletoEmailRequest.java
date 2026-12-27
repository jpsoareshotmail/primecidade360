package br.com.primecidade360.dto;

import lombok.Data;

import java.util.UUID;

@Data
public class BoletoEmailRequest {
    private UUID impostoId;
    private String origem;  // "PF" | "PJ"
    private String email;   // override email to send to
}
