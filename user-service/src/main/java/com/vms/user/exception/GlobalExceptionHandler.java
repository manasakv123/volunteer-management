package com.vms.user.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, Object>> handleRuntimeException(RuntimeException ex) {
        String msg = ex.getMessage() != null ? ex.getMessage() : "An error occurred";
        HttpStatus status = HttpStatus.BAD_REQUEST;
        String code = "BAD_REQUEST";
        if (msg.contains("not found") || msg.contains("Not found")) { status = HttpStatus.NOT_FOUND; code = "NOT_FOUND"; }
        else if (msg.contains("Unauthorized") || msg.contains("Invalid credentials")) { status = HttpStatus.UNAUTHORIZED; code = "UNAUTHORIZED"; }
        else if (msg.contains("already") || msg.contains("duplicate")) { status = HttpStatus.CONFLICT; code = "CONFLICT"; }
        return ResponseEntity.status(status).body(Map.of("error", Map.of("code", code, "message", msg, "details", List.of())));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(MethodArgumentNotValidException ex) {
        List<Map<String, String>> details = ex.getBindingResult().getFieldErrors().stream()
                .map(e -> Map.of("field", e.getField(), "issue", e.getDefaultMessage()))
                .collect(Collectors.toList());
        return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY).body(
                Map.of("error", Map.of("code", "VALIDATION_ERROR", "message", "Invalid input", "details", details)));
    }
}
