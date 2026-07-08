package com.talenttrade.backend.exception;

/**
 * Thrown when a search/filter query parameter is structurally invalid —
 * e.g. an unsupported sortBy field, or minRating outside the 0-5 range.
 */
public class InvalidSearchParameterException extends RuntimeException {

    public InvalidSearchParameterException(String message) {
        super(message);
    }
}