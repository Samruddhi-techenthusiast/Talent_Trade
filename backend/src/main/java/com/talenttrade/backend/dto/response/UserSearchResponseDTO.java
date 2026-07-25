package com.talenttrade.backend.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class UserSearchResponseDTO {

    private Long   userId;
    private String fullName;
    private String location;

    /** Nullable — null means the user has no ratings yet. */
    private Double averageRating;

    private long skillsCount;

    /** NEW: Cloudinary CDN URL for the user's profile picture. */
    private String profileImageUrl;

    /** NEW: Short bio displayed on the user search result card. */
    private String bio;

    /** NEW: Free-form availability text. */
    private String availability;

    /** NEW: ONLINE | OFFLINE | BOTH. */
    private String preferredMode;
}
