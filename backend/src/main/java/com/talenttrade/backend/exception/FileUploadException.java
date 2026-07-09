package com.talenttrade.backend.exception;

/**
 * Thrown when a file upload fails for any reason:
 * - unsupported file type
 * - file too large (caught before this by Spring's multipart limit)
 * - Cloudinary API error
 * - empty file submitted
 *
 * Maps to HTTP 400 in GlobalExceptionHandler.
 */
public class FileUploadException extends RuntimeException {

    public FileUploadException(String message) {
        super(message);
    }

    public FileUploadException(String message, Throwable cause) {
        super(message, cause);
    }
}
