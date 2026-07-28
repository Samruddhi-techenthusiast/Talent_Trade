package com.talenttrade.backend.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.talenttrade.backend.model.entity.Rating;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class RatingResponse {

    private Long   id;
    private Long   tradeId;

    private Long   raterUserId;
    private String raterUserName;

    private Long   ratedUserId;
    private String ratedUserName;

    // ── Overall ───────────────────────────────────────────────────────────────
    private Integer stars;
    private String  comment;

    // ── Dimension ratings (NEW) ───────────────────────────────────────────────

    /**
     * NEW: Communication rating 1–5.
     * Null means the rater did not fill in this dimension.
     * @JsonInclude(NON_NULL) ensures null fields are omitted from JSON
     * so existing API consumers are not broken.
     */
    private Integer communication;

    /**
     * NEW: Knowledge/skill quality rating 1–5.
     * Null means the rater did not fill in this dimension.
     */
    private Integer knowledge;

    /**
     * NEW: Whether the rater would recommend this user.
     * Null means the rater skipped this question.
     */
    private Boolean wouldRecommend;

    private LocalDateTime createdAt;

    /**
     * Converts a Rating entity to its response DTO.
     * All fields including the new dimension ratings are mapped here.
     * Null entity fields produce null DTO fields — omitted from JSON
     * by @JsonInclude(NON_NULL).
     */
    public static RatingResponse fromEntity(Rating rating) {
        return RatingResponse.builder()
                .id(rating.getId())
                .tradeId(rating.getTrade().getId())
                .raterUserId(rating.getRaterUser().getId())
                .raterUserName(rating.getRaterUser().getFullName())
                .ratedUserId(rating.getRatedUser().getId())
                .ratedUserName(rating.getRatedUser().getFullName())
                .stars(rating.getStars())
                .comment(rating.getComment())
                .communication(rating.getCommunication())   // NEW
                .knowledge(rating.getKnowledge())           // NEW
                .wouldRecommend(rating.getWouldRecommend()) // NEW
                .createdAt(rating.getCreatedAt())
                .build();
    }
}
