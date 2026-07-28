package com.talenttrade.backend.service;

import com.talenttrade.backend.dto.request.RatingRequest;
import com.talenttrade.backend.dto.response.AverageRatingResponse;
import com.talenttrade.backend.dto.response.RatingResponse;
import com.talenttrade.backend.security.UserPrincipal;

import java.util.List;

public interface RatingService {

    /**
     * Submits a rating for a completed trade.
     *
     * Enforced rules:
     *  - the trade must exist and be in COMPLETED status
     *  - the rater must be a participant (sender or receiver) of the trade
     *  - the ratedUserId must be the OTHER participant, not the rater themselves
     *  - the rater cannot have already rated this trade (DB-level + app-level check)
     *  - stars must be between 1 and 5 (enforced via @Valid on the controller)
     *  - communication and knowledge must be 1–5 if provided (optional)
     *  - wouldRecommend is a boolean, optional
     *
     * @param request     trade id, rated user id, stars, optional comment,
     *                    optional communication, optional knowledge, optional wouldRecommend
     * @param currentUser resolved from JWT — always the rater, never from request body
     * @return            the created rating as a response DTO
     */
    RatingResponse giveRating(RatingRequest request, UserPrincipal currentUser);

    /**
     * Returns all ratings received by a given user, newest first.
     *
     * @param userId target user id
     */
    List<RatingResponse> getUserRatings(Long userId);

    /**
     * Returns the average star rating and total rating count for a user.
     * averageRating is null when the user has no ratings yet.
     *
     * @param userId target user id
     */
    AverageRatingResponse getAverageRating(Long userId);

    /**
     * NEW: Returns whether the authenticated user has already rated a given trade.
     * Used by the frontend Trades page to decide whether to show the Rate button
     * or a "Already rated" indicator on each completed trade card.
     *
     * @param tradeId     the trade to check
     * @param currentUser the authenticated user
     * @return true if a rating already exists from this user for this trade
     */
    boolean hasUserRatedTrade(Long tradeId, UserPrincipal currentUser);
}
