package com.talenttrade.backend.service;

import com.talenttrade.backend.dto.request.BlockUserRequest;
import com.talenttrade.backend.dto.response.*;
import com.talenttrade.backend.model.entity.SkillType;
import com.talenttrade.backend.model.entity.TradeStatus;
import com.talenttrade.backend.security.UserPrincipal;

/**
 * All admin-module business logic. Every method here is only ever reachable
 * through AdminController, which is protected at three independent layers:
 * SecurityConfig's "/api/admin/**" matcher, the @PreAuthorize("hasRole('ADMIN')")
 * on each controller method, and — as of this feature — JwtAuthenticationFilter
 * rejecting any already-blocked account outright before it reaches this layer.
 */
public interface AdminService {

    /** Search/list users. All filters optional; enabled=null shows both active and blocked. */
    PagedResponse<AdminUserResponseDTO> searchUsers(
            String keyword, String location, Boolean enabled, int page, int size, String sortBy);

    /**
     * Blocks a user immediately — their next API call (including any
     * already-open session) is rejected by JwtAuthenticationFilter, not just
     * future login attempts.
     *
     * Guards: cannot block yourself, cannot block another admin (prevents an
     * accidental or malicious lockout of platform administration).
     */
    AdminUserResponseDTO blockUser(Long userId, BlockUserRequest request, UserPrincipal admin);

    AdminUserResponseDTO unblockUser(Long userId);

    /** Search/list skills across all users — no TEACH-only or owner restriction. */
    PagedResponse<AdminSkillResponseDTO> searchSkills(
            String keyword, String category, SkillType skillType, Long userId, int page, int size);

    /**
     * Hard-deletes a skill.
     * @throws com.talenttrade.backend.exception.SkillInUseException
     *         if the skill is referenced by any trade (offered or requested)
     */
    void deleteSkill(Long skillId);

    /** Lists reviews for moderation. All filters optional. */
    PagedResponse<AdminReviewResponseDTO> listReviews(
            Long ratedUserId, Integer minStars, Integer maxStars, int page, int size);

    /** Hard-deletes an inappropriate/fake review. */
    void deleteReview(Long reviewId);

    /** Monitors trades platform-wide. All filters optional. */
    PagedResponse<TradeResponseDTO> monitorTrades(TradeStatus status, Long userId, int page, int size);

    /** Platform-wide metrics for the analytics dashboard. */
    AnalyticsResponseDTO getAnalytics();
}
