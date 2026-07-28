package com.talenttrade.backend.controller;

import com.talenttrade.backend.dto.request.RatingRequest;
import com.talenttrade.backend.dto.response.AverageRatingResponse;
import com.talenttrade.backend.dto.response.RatingResponse;
import com.talenttrade.backend.security.UserPrincipal;
import com.talenttrade.backend.service.RatingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/ratings")
@RequiredArgsConstructor
public class RatingController {

    private final RatingService ratingService;

    /**
     * POST /api/ratings
     *
     * Submits a rating for a completed trade.
     * The rater is always the authenticated user — never accepted from the request body.
     *
     * Request body:
     * {
     *   "tradeId": 14,
     *   "ratedUserId": 7,
     *   "stars": 5,
     *   "comment": "Great Java mentor!",
     *   "communication": 5,
     *   "knowledge": 4,
     *   "wouldRecommend": true
     * }
     */
    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<RatingResponse> giveRating(
            @Valid @RequestBody RatingRequest request,
            @AuthenticationPrincipal UserPrincipal currentUser) {

        log.info("POST /api/ratings by user id={} for trade id={}",
                currentUser.getId(), request.getTradeId());
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ratingService.giveRating(request, currentUser));
    }

    /**
     * GET /api/ratings/user/{userId}
     * Returns all ratings received by a given user, newest first.
     */
    @GetMapping("/user/{userId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<RatingResponse>> getUserRatings(@PathVariable Long userId) {
        log.info("GET /api/ratings/user/{}", userId);
        return ResponseEntity.ok(ratingService.getUserRatings(userId));
    }

    /**
     * GET /api/ratings/average/{userId}
     * Returns the average star rating and total rating count for a user.
     * averageRating is null if the user has no ratings yet.
     */
    @GetMapping("/average/{userId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<AverageRatingResponse> getAverageRating(@PathVariable Long userId) {
        log.info("GET /api/ratings/average/{}", userId);
        return ResponseEntity.ok(ratingService.getAverageRating(userId));
    }

    /**
     * GET /api/ratings/trade/{tradeId}/has-rated
     *
     * NEW: Returns whether the authenticated user has already rated a given trade.
     * Used by the Trades page to decide whether to show the Rate button or
     * an "Already rated" indicator on each completed trade card.
     *
     * Response: { "hasRated": true | false }
     *
     * Why a dedicated endpoint instead of embedding this in the trade response?
     * Keeping the rating check in the ratings module preserves separation of concerns.
     * The trade service doesn't need to know about the rating service.
     */
    @GetMapping("/trade/{tradeId}/has-rated")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Boolean>> hasUserRatedTrade(
            @PathVariable Long tradeId,
            @AuthenticationPrincipal UserPrincipal currentUser) {

        log.info("GET /api/ratings/trade/{}/has-rated by user id={}", tradeId, currentUser.getId());
        boolean hasRated = ratingService.hasUserRatedTrade(tradeId, currentUser);
        return ResponseEntity.ok(Map.of("hasRated", hasRated));
    }
}
