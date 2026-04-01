package com.venato.sigo_backend.Exceptions;

public class PacienteAlreadyExistsException extends RuntimeException {
    public PacienteAlreadyExistsException(String message) {
        super(message);
    }
}
