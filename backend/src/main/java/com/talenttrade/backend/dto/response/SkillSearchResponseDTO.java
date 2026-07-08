package com.talenttrade.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SkillSearchResponseDTO {

    private Long skillId;
    private String skillName;
    private String category;
    private String proficiencyLevel;
    private String description;

    private Long ownerId;
    private String ownerName;

    /**
     * The owning user's average rating across all ratings they've received.
     * Nullable — a user with zero ratings has no average to show; the
     * frontend should render this as "No ratings yet" rather than "0.0".
     */
    private Double ownerRating;
}
