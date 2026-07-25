package com.talenttrade.backend.model.entity;

/**
 * Describes the teaching/learning mode a user prefers.
 * Stored as a STRING in the database so the column is self-documenting.
 */
public enum PreferredMode {

    /** Sessions conducted entirely via video call, chat, or shared screen. */
    ONLINE,

    /** Sessions conducted in person at an agreed location. */
    OFFLINE,

    /** The user is comfortable with either mode. */
    BOTH
}
