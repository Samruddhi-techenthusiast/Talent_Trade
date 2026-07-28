package com.talenttrade.backend.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RatingRequest {

    @NotNull(message = "Trade id is required")
    private Long tradeId;

    @NotNull(message = "Rated user id is required")
    private Long ratedUserId;

    // ── Overall ───────────────────────────────────────────────────────────────

    @NotNull(message = "Stars rating is required")
    @Min(value = 1, message = "Stars must be at least 1")
    @Max(value = 5, message = "Stars must be at most 5")
    private Integer stars;

    @Size(max = 1000, message = "Comment must not exceed 1000 characters")
    private String comment;

    // ── Dimension ratings (NEW, all optional) ─────────────────────────────────

    /**
     * NEW: How well did the user communicate? 1–5.
     * Optional — null means the rater chose not to rate this dimension.
     */
    @Min(value = 1, message = "Communication rating must be at least 1")
    @Max(value = 5, message = "Communication rating must be at most 5")
    private Integer communication;

    /**
     * NEW: How knowledgeable was the user about their offered skill? 1–5.
     * Optional — null means not rated.
     */
    @Min(value = 1, message = "Knowledge rating must be at least 1")
    @Max(value = 5, message = "Knowledge rating must be at most 5")
    private Integer knowledge;

    /**
     * NEW: Would you recommend this person to another learner?
     * Optional — null means the rater skipped this question.
     */
    private Boolean wouldRecommend;

    // NOTE: raterUserId is intentionally absent.
    // The rater is always resolved from the authenticated JWT principal —
    // never trusted from client input. This prevents a user from submitting
    // a rating that appears to come from someone else.
}
