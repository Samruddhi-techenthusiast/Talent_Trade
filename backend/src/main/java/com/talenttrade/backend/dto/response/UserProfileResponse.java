package com.talenttrade.backend.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.talenttrade.backend.model.entity.User;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * Full profile response returned by:
 *   GET /api/users/me       — own profile (enriched with skills, rating, trades)
 *   GET /api/users/{id}     — public profile of any user
 *
 * Fields added vs original:
 *   - availability          — e.g. "Weekday evenings 7-10 PM"
 *   - preferredMode         — ONLINE / OFFLINE / BOTH
 *   - teachSkills           — list of SkillSummary (name + level + category)
 *   - learnSkills           — list of SkillSummary
 *   - averageRating         — null if no ratings yet
 *   - totalRatings          — 0 if no ratings yet
 *   - completedTradesCount  — social proof metric
 *   - memberSince           — human-readable join date
 *
 * @JsonInclude(NON_NULL) ensures null fields are omitted from the JSON
 * response so existing API consumers that don't use new fields are not broken.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class UserProfileResponse {

    // ── Identity ──────────────────────────────────────────────────────────────
    private Long   id;
    private String fullName;
    private String email;
    private String role;

    // ── Profile ───────────────────────────────────────────────────────────────
    private String profileImageUrl;
    private String bio;
    private String location;
    private String linkedinUrl;
    private String githubUrl;

    /** NEW — free-form availability text e.g. "Weekday evenings 7-10 PM IST" */
    private String availability;

    /** NEW — ONLINE | OFFLINE | BOTH */
    private String preferredMode;

    // ── Skills ────────────────────────────────────────────────────────────────

    /**
     * NEW — skills the user can teach, sorted by name.
     * Embedded in the profile response so the public profile page
     * needs only ONE API call, not two (profile + skills separately).
     */
    private List<SkillSummary> teachSkills;

    /**
     * NEW — skills the user wants to learn, sorted by name.
     */
    private List<SkillSummary> learnSkills;

    // ── Social proof ──────────────────────────────────────────────────────────

    /**
     * NEW — average star rating across all completed trades.
     * Null means the user has no ratings yet (not "zero stars").
     * The frontend should render "No ratings yet" for null, not "0.0 ★".
     */
    private Double averageRating;

    /** NEW — total number of ratings received. */
    private long totalRatings;

    /**
     * NEW — per-star counts for this user's received ratings, keyed 1-5.
     * Only stars with at least one rating are present (e.g. a user with only
     * 5-star ratings has a map with just {5: N}). Powers the rating
     * histogram on the profile page with real data instead of a placeholder.
     */
    private Map<Integer, Long> ratingBreakdown;

    /**
     * NEW — number of completed trades.
     * Used as social proof: "8 completed trades" signals a reliable trader.
     */
    private long completedTradesCount;

    // ── Audit ─────────────────────────────────────────────────────────────────
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // ── Nested DTOs ───────────────────────────────────────────────────────────

    /**
     * Lightweight skill representation used inside UserProfileResponse.
     * We don't embed the full SkillResponse to keep the profile payload lean —
     * only the fields needed for display on the profile page are included.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SkillSummary {
        private Long    id;
        private String  name;
        private String  level;        // BEGINNER / INTERMEDIATE / ADVANCED
        private String  category;
        private Integer experienceInYears;
        private String  imageUrl;
    }

    /**
     * Base factory — maps only the User entity fields.
     * The service layer calls this and then sets the enriched fields
     * (skills, rating, trades) separately after loading them from their
     * own repositories. This keeps the mapping clean and testable.
     */
    public static UserProfileResponse fromEntity(User user) {
        return UserProfileResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .role(user.getRole().name())
                .profileImageUrl(user.getProfileImageUrl())
                .bio(user.getBio())
                .location(user.getLocation())
                .linkedinUrl(user.getLinkedinUrl())
                .githubUrl(user.getGithubUrl())
                .availability(user.getAvailability())
                .preferredMode(user.getPreferredMode() != null
                        ? user.getPreferredMode().name() : null)
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .build();
    }
}
