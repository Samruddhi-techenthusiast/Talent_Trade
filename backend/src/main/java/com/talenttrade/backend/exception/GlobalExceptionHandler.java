package com.talenttrade.backend.exception;

import com.talenttrade.backend.dto.response.ApiErrorResponse;
import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartException;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    // ── File upload exceptions ────────────────────────────────────────────────────

    // Handler 1: our own validation (wrong type, client-side size check)
    @ExceptionHandler(FileUploadException.class)
    public ResponseEntity<ApiErrorResponse> handleFileUpload(
            FileUploadException ex, HttpServletRequest request) {

        return build(HttpStatus.BAD_REQUEST, "File Upload Error", ex.getMessage(), request);
    }

    // Handler 2: Spring's multipart size limit (spring.servlet.multipart.max-file-size)
// Without this handler, Spring returns a generic 500 when the limit is exceeded.
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ApiErrorResponse> handleMaxUploadSize(
            MaxUploadSizeExceededException ex, HttpServletRequest request) {

        return build(HttpStatus.BAD_REQUEST, "File Too Large",
                "File size exceeds the maximum limit of 5 MB. Please upload a smaller image.",
                request);
    }

    /**
     * Handler 3: any other malformed multipart request — most commonly a client
     * that sent "Content-Type: multipart/form-data" without a boundary
     * parameter (e.g. a hardcoded header overriding what axios/the browser
     * would have generated), so the servlet container's part parser can't
     * split the body into fields at all.
     *
     * MaxUploadSizeExceededException (handled above) is itself a subtype of
     * MultipartException — Spring's handler resolution always prefers the
     * more specific match, so that case is still routed to Handler 2, not
     * here. This one only catches everything else: missing boundary,
     * truncated body, wrong encoding, etc.
     *
     * Without this handler, any of those cases fell through to the generic
     * Exception.class fallback at the bottom of this file and returned a
     * bare, unhelpful 500 instead of a clear 400.
     */
    @ExceptionHandler(MultipartException.class)
    public ResponseEntity<ApiErrorResponse> handleMultipartError(
            MultipartException ex, HttpServletRequest request) {

        log.warn("Malformed multipart request at {}: {}", request.getRequestURI(), ex.getMessage());
        return build(HttpStatus.BAD_REQUEST, "Bad Request",
                "The uploaded file could not be processed. Please try again.", request);
    }

    // ── Domain exceptions ─────────────────────────────────────────────────────

    @ExceptionHandler(UserAlreadyExistsException.class)
    public ResponseEntity<ApiErrorResponse> handleUserAlreadyExists(
            UserAlreadyExistsException ex, HttpServletRequest request) {
        log.warn("User already exists: {}", ex.getMessage());
        return build(HttpStatus.CONFLICT, "Conflict", ex.getMessage(), request);
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ApiErrorResponse> handleResourceNotFound(
            ResourceNotFoundException ex, HttpServletRequest request) {
        log.warn("Resource not found: {}", ex.getMessage());
        return build(HttpStatus.NOT_FOUND, "Not Found", ex.getMessage(), request);
    }

    @ExceptionHandler(InvalidCredentialsException.class)
    public ResponseEntity<ApiErrorResponse> handleInvalidCredentials(
            InvalidCredentialsException ex, HttpServletRequest request) {
        log.warn("Invalid credentials: {}", ex.getMessage());
        return build(HttpStatus.UNAUTHORIZED, "Unauthorized", ex.getMessage(), request);
    }

    @ExceptionHandler(DuplicateResourceException.class)
    public ResponseEntity<ApiErrorResponse> handleDuplicateResource(
            DuplicateResourceException ex, HttpServletRequest request) {
        log.warn("Duplicate resource: {}", ex.getMessage());
        return build(HttpStatus.CONFLICT, "Duplicate Resource", ex.getMessage(), request);
    }

    // ── Admin exceptions ───────────────────────────────────────────────────────

    @ExceptionHandler(SkillInUseException.class)
    public ResponseEntity<ApiErrorResponse> handleSkillInUse(
            SkillInUseException ex, HttpServletRequest request) {
        log.warn("Skill deletion blocked: {}", ex.getMessage());
        return build(HttpStatus.CONFLICT, "Conflict", ex.getMessage(), request);
    }

    @ExceptionHandler(AdminActionNotAllowedException.class)
    public ResponseEntity<ApiErrorResponse> handleAdminActionNotAllowed(
            AdminActionNotAllowedException ex, HttpServletRequest request) {
        log.warn("Admin action blocked: {}", ex.getMessage());
        return build(HttpStatus.FORBIDDEN, "Forbidden", ex.getMessage(), request);
    }

    // ── Trade exceptions ──────────────────────────────────────────────────────

    @ExceptionHandler(TradeNotFoundException.class)
    public ResponseEntity<ApiErrorResponse> handleTradeNotFound(
            TradeNotFoundException ex, HttpServletRequest request) {
        log.warn("Trade not found: {}", ex.getMessage());
        return build(HttpStatus.NOT_FOUND, "Not Found", ex.getMessage(), request);
    }

    @ExceptionHandler(InvalidTradeException.class)
    public ResponseEntity<ApiErrorResponse> handleInvalidTrade(
            InvalidTradeException ex, HttpServletRequest request) {
        log.warn("Invalid trade operation: {}", ex.getMessage());
        return build(HttpStatus.BAD_REQUEST, "Invalid Operation", ex.getMessage(), request);
    }

    @ExceptionHandler(UnauthorizedTradeActionException.class)
    public ResponseEntity<ApiErrorResponse> handleUnauthorizedTradeAction(
            UnauthorizedTradeActionException ex, HttpServletRequest request) {
        log.warn("Unauthorized trade action: {}", ex.getMessage());
        return build(HttpStatus.FORBIDDEN, "Forbidden", ex.getMessage(), request);
    }

    // ── Rating exceptions ─────────────────────────────────────────────────────

    @ExceptionHandler(DuplicateRatingException.class)
    public ResponseEntity<ApiErrorResponse> handleDuplicateRating(
            DuplicateRatingException ex, HttpServletRequest request) {
        log.warn("Duplicate rating attempt: {}", ex.getMessage());
        return build(HttpStatus.CONFLICT, "Duplicate Rating", ex.getMessage(), request);
    }

    @ExceptionHandler(InvalidRatingException.class)
    public ResponseEntity<ApiErrorResponse> handleInvalidRating(
            InvalidRatingException ex, HttpServletRequest request) {
        log.warn("Invalid rating attempt: {}", ex.getMessage());
        return build(HttpStatus.BAD_REQUEST, "Invalid Rating", ex.getMessage(), request);
    }

    // ── Notification exceptions ───────────────────────────────────────────────

    @ExceptionHandler(NotificationNotFoundException.class)
    public ResponseEntity<ApiErrorResponse> handleNotificationNotFound(
            NotificationNotFoundException ex, HttpServletRequest request) {
        log.warn("Notification not found: {}", ex.getMessage());
        return build(HttpStatus.NOT_FOUND, "Not Found", ex.getMessage(), request);
    }

    @ExceptionHandler(UnauthorizedAccessException.class)
    public ResponseEntity<ApiErrorResponse> handleUnauthorizedAccess(
            UnauthorizedAccessException ex, HttpServletRequest request) {
        log.warn("Unauthorized access attempt: {}", ex.getMessage());
        return build(HttpStatus.FORBIDDEN, "Forbidden", ex.getMessage(), request);
    }

    // ── Search exceptions (NEW) ───────────────────────────────────────────────

    @ExceptionHandler(InvalidSearchParameterException.class)
    public ResponseEntity<ApiErrorResponse> handleInvalidSearchParameter(
            InvalidSearchParameterException ex, HttpServletRequest request) {
        log.warn("Invalid search parameter: {}", ex.getMessage());
        return build(HttpStatus.BAD_REQUEST, "Invalid Search Parameter", ex.getMessage(), request);
    }

    // ── Spring Security exceptions ────────────────────────────────────────────

    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ApiErrorResponse> handleBadCredentials(
            BadCredentialsException ex, HttpServletRequest request) {
        return build(HttpStatus.UNAUTHORIZED, "Unauthorized", "Invalid email or password", request);
    }

    @ExceptionHandler(DisabledException.class)
    public ResponseEntity<ApiErrorResponse> handleDisabledAccount(
            DisabledException ex, HttpServletRequest request) {
        return build(HttpStatus.FORBIDDEN, "Forbidden",
                "Your account has been disabled. Please contact support.", request);
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiErrorResponse> handleAccessDenied(
            AccessDeniedException ex, HttpServletRequest request) {
        return build(HttpStatus.FORBIDDEN, "Forbidden",
                "You do not have permission to access this resource.", request);
    }

    // ── Validation exceptions ─────────────────────────────────────────────────

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiErrorResponse> handleValidation(
            MethodArgumentNotValidException ex, HttpServletRequest request) {

        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getAllErrors().forEach(err -> {
            String field = ((FieldError) err).getField();
            errors.put(field, err.getDefaultMessage());
        });

        ApiErrorResponse response = ApiErrorResponse.builder()
                .status(HttpStatus.BAD_REQUEST.value())
                .error("Validation Failed")
                .message("Input validation failed. Please check the errors.")
                .path(request.getRequestURI())
                .timestamp(LocalDateTime.now())
                .validationErrors(errors)
                .build();

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    // ── Database-level exceptions ────────────────────────────────────────────
    //
    // Without these, ANY schema mismatch, constraint violation, or SQL failure
    // (e.g. a column the ORM expects but the actual table doesn't have, a
    // unique-constraint clash, a value too long for its column) fell through
    // to the generic Exception.class handler below and came back as a bare,
    // unhelpful 500 — indistinguishable from every other kind of failure.
    // Splitting this out means the *next* time something like that happens,
    // it's diagnosable from the server log in seconds instead of a full
    // manual trace through every layer.

    /**
     * Specific case: a unique constraint or FK violation (e.g. duplicate
     * email, duplicate skill name+type per user). More common as a genuine
     * user-facing error than the broader DataAccessException below, so it
     * gets its own message and a 409 Conflict instead of a 500.
     */
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiErrorResponse> handleDataIntegrityViolation(
            DataIntegrityViolationException ex, HttpServletRequest request) {

        log.error("Data integrity violation at {}: {}", request.getRequestURI(), ex.getMessage(), ex);
        return build(HttpStatus.CONFLICT, "Conflict",
                "This operation conflicts with existing data (e.g. a duplicate value).", request);
    }

    /**
     * Catch-all for every other Spring Data / JDBC failure — including the
     * "table doesn't have the column the entity expects" class of bug that
     * ddl-auto=update can silently leave behind. Logged at ERROR with the
     * full exception (including the real SQL error message) so it shows up
     * immediately in the server console instead of requiring a manual trace.
     */
    @ExceptionHandler(DataAccessException.class)
    public ResponseEntity<ApiErrorResponse> handleDataAccessException(
            DataAccessException ex, HttpServletRequest request) {

        log.error("Database error at {}: {}", request.getRequestURI(), ex.getMostSpecificCause().getMessage(), ex);
        return build(HttpStatus.INTERNAL_SERVER_ERROR, "Database Error",
                "A database error occurred while processing your request.", request);
    }

    // ── Fallback ──────────────────────────────────────────────────────────────

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiErrorResponse> handleGeneric(
            Exception ex, HttpServletRequest request) {
        log.error("Unexpected error at {}: {}", request.getRequestURI(), ex.getMessage(), ex);
        return build(HttpStatus.INTERNAL_SERVER_ERROR, "Internal Server Error",
                "An unexpected error occurred. Please try again later.", request);
    }

    // ── Helper ────────────────────────────────────────────────────────────────

    private ResponseEntity<ApiErrorResponse> build(
            HttpStatus status, String error, String message, HttpServletRequest request) {

        ApiErrorResponse body = ApiErrorResponse.builder()
                .status(status.value())
                .error(error)
                .message(message)
                .path(request.getRequestURI())
                .timestamp(LocalDateTime.now())
                .build();

        return ResponseEntity.status(status).body(body);
    }
}
