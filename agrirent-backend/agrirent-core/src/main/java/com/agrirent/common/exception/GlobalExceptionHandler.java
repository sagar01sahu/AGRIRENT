package com.agrirent.common.exception;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(AiModelNotConnectedException.class)
    public ResponseEntity<Map<String, Object>> handleAiModelNotConnected(
            AiModelNotConnectedException ex, HttpServletRequest request) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", "AI_MODEL_NOT_CONNECTED");
        body.put("message", ex.getMessage() != null && !ex.getMessage().isEmpty()
                ? ex.getMessage()
                : "AI model is not integrated yet. Set AI_MODEL_PROVIDER, AI_MODEL_API_URL, and AI_MODEL_API_KEY environment variables to enable this feature.");
        body.put("endpoint", request.getRequestURI());
        body.put("timestamp", Instant.now().toString());
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(body);
    }

    @ExceptionHandler(SpeechToTextNotConnectedException.class)
    public ResponseEntity<Map<String, Object>> handleSpeechToTextNotConnected(
            SpeechToTextNotConnectedException ex, HttpServletRequest request) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", "SPEECH_TO_TEXT_NOT_CONNECTED");
        body.put("message", "Speech-to-text service is not integrated yet. Set STT_PROVIDER, STT_API_URL, and STT_API_KEY environment variables to enable this feature.");
        body.put("endpoint", request.getRequestURI());
        body.put("timestamp", Instant.now().toString());
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(body);
    }

    @ExceptionHandler(SlotConflictException.class)
    public ResponseEntity<Map<String, Object>> handleSlotConflict(
            SlotConflictException ex, HttpServletRequest request) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", "SLOT_CONFLICT");
        body.put("message", ex.getMessage() != null ? ex.getMessage() : "SLOT_FULL: Please choose another time slot.");
        body.put("endpoint", request.getRequestURI());
        body.put("timestamp", Instant.now().toString());
        return ResponseEntity.status(HttpStatus.CONFLICT).body(body);
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<Map<String, Object>> handleNotFound(
            ResourceNotFoundException ex, HttpServletRequest request) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", "NOT_FOUND");
        body.put("message", ex.getMessage());
        body.put("endpoint", request.getRequestURI());
        body.put("timestamp", Instant.now().toString());
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(body);
    }

    @ExceptionHandler(org.springframework.web.servlet.resource.NoResourceFoundException.class)
    public ResponseEntity<Map<String, Object>> handleNoResourceFound(
            org.springframework.web.servlet.resource.NoResourceFoundException ex, HttpServletRequest request) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", "NOT_FOUND");
        body.put("message", "Endpoint not found: " + request.getRequestURI() + ". Check /api/v1/swagger-ui.html for available endpoints.");
        body.put("endpoint", request.getRequestURI());
        body.put("timestamp", Instant.now().toString());
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(body);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(
            MethodArgumentNotValidException ex, HttpServletRequest request) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", "BAD_REQUEST");
        body.put("message", ex.getBindingResult().getFieldError() != null
                ? ex.getBindingResult().getFieldError().getDefaultMessage()
                : "Validation error");
        body.put("endpoint", request.getRequestURI());
        body.put("timestamp", Instant.now().toString());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGeneral(
            Exception ex, HttpServletRequest request) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", "INTERNAL_SERVER_ERROR");
        body.put("message", ex.getMessage() != null ? ex.getMessage() : "Unexpected internal error");
        body.put("endpoint", request.getRequestURI());
        body.put("timestamp", Instant.now().toString());
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(body);
    }
}
