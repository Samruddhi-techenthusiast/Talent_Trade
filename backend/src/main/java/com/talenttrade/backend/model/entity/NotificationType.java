package com.talenttrade.backend.model.entity;

/**
 * Categories of platform notifications.
 *
 * Rules for usage:
 *  - TRADE_REQUEST    → sent to the receiver when a new trade is created
 *  - TRADE_ACCEPTED   → sent to the sender when the receiver accepts
 *  - TRADE_REJECTED   → sent to the sender when the receiver rejects
 *  - TRADE_COMPLETED  → sent to both participants when a trade is completed
 *  - NEW_MATCH_FOUND  → sent to a user when the matching algorithm finds a
 *                       high-score (score >= 100) new match
 *  - RATING_RECEIVED  → sent to a user when another user rates them after
 *                       a completed trade
 *  - NEW_MESSAGE      → sent to a user when they receive a chat message
 *                       inside an accepted trade chat room. Used by
 *                       ChatServiceImpl when it persists a new ChatMessage.
 *
 * The frontend maps each type to an icon and colour in the TYPE_CONFIG object
 * inside Notifications.jsx. Every new type added here must also be added there.
 */
public enum NotificationType {
    TRADE_REQUEST,
    TRADE_ACCEPTED,
    TRADE_REJECTED,
    TRADE_COMPLETED,
    NEW_MATCH_FOUND,
    RATING_RECEIVED,

    /**
     * NEW: Fired when a chat message is received.
     * Only sent when the recipient is NOT currently viewing the chat room.
     * (The "currently viewing" check is omitted in the initial implementation
     * and can be added when WebSocket online-presence tracking is implemented.)
     */
    NEW_MESSAGE
}
