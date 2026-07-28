package com.talenttrade.backend.controller;

import com.talenttrade.backend.dto.request.BlockUserRequest;
import com.talenttrade.backend.dto.response.*;
import com.talenttrade.backend.model.entity.SkillType;
import com.talenttrade.backend.model.entity.TradeStatus;
import com.talenttrade.backend.security.UserPrincipal;
import com.talenttrade.backend.service.AdminService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/**
 * Admin console REST surface.
 *
 * Security is layered, not single-point:
 *   1) SecurityConfig matches "/api/admin/**" to hasRole("ADMIN") — a non-admin
 *      JWT never even reaches these methods.
 *   2) Every method below ALSO carries its own @PreAuthorize("hasRole('ADMIN')")
 *      — redundant with (1) today, but means this controller stays safe even
 *      if a future refactor of SecurityConfig's matcher ordering introduces a
 *      gap; the check travels with the code that needs it.
 *   3) JwtAuthenticationFilter now rejects any already-blocked account outright
 *      (see that class) — relevant here because it means a blocked admin
 *      (should that ever happen) loses access immediately too.
 */
@Slf4j
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    // ── Users ────────────────────────────────────────────────────────────────

    /**
     * GET /api/admin/users
     * Combined "view" and "search" — all filters optional and combinable.
     *   keyword  - matches fullName OR email, case-insensitive
     *   location - exact match, case-insensitive
     *   enabled  - true (active only) | false (blocked only) | omitted (both)
     *   sortBy   - "createdAt" (default, newest first) | "email"
     */
    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PagedResponse<AdminUserResponseDTO>> searchUsers(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) Boolean enabled,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String sortBy) {

        log.info("ADMIN: GET /api/admin/users keyword='{}' location='{}' enabled={}", keyword, location, enabled);
        return ResponseEntity.ok(adminService.searchUsers(keyword, location, enabled, page, size, sortBy));
    }

    /**
     * PUT /api/admin/users/{id}/block
     * Blocks the account immediately — JwtAuthenticationFilter rejects the
     * user's very next request, even on an already-open session. Cannot be
     * used against your own account or another admin account.
     */
    @PutMapping("/users/{id}/block")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminUserResponseDTO> blockUser(
            @PathVariable("id") Long userId,
            @Valid @RequestBody(required = false) BlockUserRequest request,
            @AuthenticationPrincipal UserPrincipal currentAdmin) {

        log.warn("ADMIN id={}: blocking user id={}", currentAdmin.getId(), userId);
        return ResponseEntity.ok(adminService.blockUser(userId, request, currentAdmin));
    }

    /** PUT /api/admin/users/{id}/unblock */
    @PutMapping("/users/{id}/unblock")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminUserResponseDTO> unblockUser(
            @PathVariable("id") Long userId,
            @AuthenticationPrincipal UserPrincipal currentAdmin) {

        log.info("ADMIN id={}: unblocking user id={}", currentAdmin.getId(), userId);
        return ResponseEntity.ok(adminService.unblockUser(userId));
    }

    // ── Skills ───────────────────────────────────────────────────────────────

    /**
     * GET /api/admin/skills
     * Unlike the public marketplace search, this covers BOTH TEACH and LEARN
     * skills and every owner, blocked or not — needed to actually audit for
     * fakes.
     *   keyword    - matches name OR description
     *   category   - exact match
     *   skillType  - TEACH | LEARN | omitted (both)
     *   userId     - restrict to one user's listings
     */
    @GetMapping("/skills")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PagedResponse<AdminSkillResponseDTO>> searchSkills(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) SkillType skillType,
            @RequestParam(required = false) Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        log.info("ADMIN: GET /api/admin/skills keyword='{}' category='{}' type={} userId={}",
                keyword, category, skillType, userId);
        return ResponseEntity.ok(adminService.searchSkills(keyword, category, skillType, userId, page, size));
    }

    /**
     * DELETE /api/admin/skills/{id}
     * Hard delete. Returns 409 if the skill is still referenced by a trade.
     */
    @DeleteMapping("/skills/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteSkill(
            @PathVariable("id") Long skillId,
            @AuthenticationPrincipal UserPrincipal currentAdmin) {

        log.warn("ADMIN id={}: deleting skill id={}", currentAdmin.getId(), skillId);
        adminService.deleteSkill(skillId);
        return ResponseEntity.noContent().build();
    }

    // ── Reviews ──────────────────────────────────────────────────────────────

    /**
     * GET /api/admin/reviews
     *   ratedUserId - reviews received by a specific user
     *   minStars / maxStars - inclusive star-count range, 1-5
     */
    @GetMapping("/reviews")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PagedResponse<AdminReviewResponseDTO>> listReviews(
            @RequestParam(required = false) Long ratedUserId,
            @RequestParam(required = false) Integer minStars,
            @RequestParam(required = false) Integer maxStars,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        log.info("ADMIN: GET /api/admin/reviews ratedUserId={} minStars={} maxStars={}",
                ratedUserId, minStars, maxStars);
        return ResponseEntity.ok(adminService.listReviews(ratedUserId, minStars, maxStars, page, size));
    }

    /** DELETE /api/admin/reviews/{id} — removes an inappropriate/fake review. */
    @DeleteMapping("/reviews/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteReview(
            @PathVariable("id") Long reviewId,
            @AuthenticationPrincipal UserPrincipal currentAdmin) {

        log.warn("ADMIN id={}: deleting review id={}", currentAdmin.getId(), reviewId);
        adminService.deleteReview(reviewId);
        return ResponseEntity.noContent().build();
    }

    // ── Trades ───────────────────────────────────────────────────────────────

    /**
     * GET /api/admin/trades
     * Platform-wide trade monitoring.
     *   status - PENDING | ACCEPTED | REJECTED | CANCELLED | COMPLETED
     *   userId - trades where this user is sender OR receiver
     */
    @GetMapping("/trades")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PagedResponse<TradeResponseDTO>> monitorTrades(
            @RequestParam(required = false) TradeStatus status,
            @RequestParam(required = false) Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        log.info("ADMIN: GET /api/admin/trades status={} userId={}", status, userId);
        return ResponseEntity.ok(adminService.monitorTrades(status, userId, page, size));
    }

    // ── Analytics ────────────────────────────────────────────────────────────

    /** GET /api/admin/analytics — platform-wide metrics for the dashboard. */
    @GetMapping("/analytics")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AnalyticsResponseDTO> getAnalytics() {
        log.info("ADMIN: GET /api/admin/analytics");
        return ResponseEntity.ok(adminService.getAnalytics());
    }
}
