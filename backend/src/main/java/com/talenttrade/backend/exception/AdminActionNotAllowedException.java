package com.talenttrade.backend.exception;

/**
 * Thrown when an admin attempts an action the platform explicitly forbids
 * even for administrators — e.g. blocking their own account, or blocking
 * another admin account. These are safety guards against accidental or
 * malicious lockout of platform administration, not ordinary authorization
 * failures.
 */
public class AdminActionNotAllowedException extends RuntimeException {

    public AdminActionNotAllowedException(String message) {
        super(message);
    }
}
