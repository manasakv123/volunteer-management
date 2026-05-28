package com.vms.event.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.List;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, Object>> handleRuntimeException(RuntimeException ex) {
        String msg = ex.getMessage() != null ? ex.getMessage() : "An error occurred";
        HttpStatus status = HttpStatus.BAD_REQUEST;
        String code = "BAD_REQUEST";
        if (msg.contains("not found") || msg.contains("Not found")) { status = HttpStatus.NOT_FOUND; code = "NOT_FOUND"; }
        else if (msg.contains("already") || msg.contains("duplicate")) { status = HttpStatus.CONFLICT; code = "CONFLICT"; }
        else if (msg.contains("maximum") || msg.contains("Full")) { status = HttpStatus.CONFLICT; code = "EVENT_FULL"; }
        return ResponseEntity.status(status).body(
            Map.of("error", Map.of("code", code, "message", msg, "details", List.of()),
                   "message", msg));
    }
}
