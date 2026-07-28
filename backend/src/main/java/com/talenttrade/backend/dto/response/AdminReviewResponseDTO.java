package com.talenttrade.backend.dto.response;

import com.talenttrade.backend.model.entity.Rating;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/** Admin-facing review view, used by the moderation queue. */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminReviewResponseDTO {

    private Long id;
    private Long tradeId;

    private Long raterUserId;
    private String raterName;

    private Long ratedUserId;
    private String ratedName;

    private Integer stars;
    private String comment;

    private LocalDateTime createdAt;

    public static AdminReviewResponseDTO fromEntity(Rating rating) {
        return AdminReviewResponseDTO.builder()
                .id(rating.getId())
                .tradeId(rating.getTrade().getId())
                .raterUserId(rating.getRaterUser().getId())
                .raterName(rating.getRaterUser().getFullName())
                .ratedUserId(rating.getRatedUser().getId())
                .ratedName(rating.getRatedUser().getFullName())
                .stars(rating.getStars())
                .comment(rating.getComment())
                .createdAt(rating.getCreatedAt())
                .build();
    }
}
