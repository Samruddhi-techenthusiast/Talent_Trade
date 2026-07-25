package com.talenttrade.backend.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * One row in the skill marketplace search result.
 *
 * Every field the frontend marketplace card needs is included here so the
 * card can be rendered without a second API call to /api/users/{id}.
 *
 * Fields marked with "NEW" were absent in the original version.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class SkillSearchResponseDTO {

    // ── Skill fields ──────────────────────────────────────────────────────────

    private Long   skillId;
    private String skillName;
    private String category;
    private String proficiencyLevel;
    private String description;

    /** NEW: Required by marketplace card ("3 years experience"). */
    private Integer experienceInYears;

    /** NEW: Skill image CDN URL from Cloudinary. Null means no image uploaded. */
    private String skillImageUrl;

    // ── Owner (teacher) fields ────────────────────────────────────────────────

    private Long   ownerId;
    private String ownerName;

    /**
     * Nullable — a user with zero ratings has no average to show.
     * Frontend should render "No ratings yet" rather than "0.0 stars".
     */
    private Double ownerRating;

    /** NEW: Cloudinary CDN URL for the owner's profile picture. */
    private String ownerProfileImageUrl;

    /** NEW: Used for the location filter chip on the marketplace card. */
    private String ownerLocation;

    /**
     * NEW: Human-readable availability string, e.g. "Weekday evenings 7-10 PM".
     * Displayed on the marketplace card so searchers can assess fit immediately.
     */
    private String ownerAvailability;

    /**
     * NEW: ONLINE | OFFLINE | BOTH.
     * Displayed as a badge on the marketplace card and used by the filter.
     */
    private String ownerPreferredMode;
}
