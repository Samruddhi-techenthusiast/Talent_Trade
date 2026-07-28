package com.talenttrade.backend.exception;

/**
 * Thrown when an admin attempts to hard-delete a Skill that is still
 * referenced by one or more TradeRequest rows (as offeredSkill or
 * requestedSkill). Deleting it would violate the FK constraint on
 * trade_requests — this exception lets AdminController return a clear
 * 409 Conflict instead of a raw DataIntegrityViolationException / 500.
 */
public class SkillInUseException extends RuntimeException {

    public SkillInUseException(String message) {
        super(message);
    }
}
