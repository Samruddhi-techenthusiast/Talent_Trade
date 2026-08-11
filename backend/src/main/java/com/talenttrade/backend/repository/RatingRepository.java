package com.talenttrade.backend.repository;

import com.talenttrade.backend.model.entity.Rating;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RatingRepository extends JpaRepository<Rating, Long> {

    /**
     * All ratings received BY a given user, newest first.
     * Used by GET /api/ratings/user/{userId}.
     */
    List<Rating> findByRatedUserIdOrderByCreatedAtDesc(Long ratedUserId);

    /**
     * Duplicate-prevention check: has this rater already rated this specific trade?
     * Called before inserting a new rating — backed by the DB unique constraint too.
     */
    Optional<Rating> findByTradeIdAndRaterUserId(Long tradeId, Long raterUserId);

    boolean existsByTradeIdAndRaterUserId(Long tradeId, Long raterUserId);

    /**
     * Computes the average star rating for a user.
     * Returns null (via Optional) if the user has no ratings yet —
     * AVG() on an empty set returns SQL NULL, not 0, so this must be handled
     * in the service layer to avoid a NullPointerException on unboxing.
     */
    @Query("SELECT AVG(r.stars) FROM Rating r WHERE r.ratedUser.id = :userId")
    Optional<Double> findAverageRatingByUserId(@Param("userId") Long userId);

    /**
     * Total number of ratings received by a user — used alongside the average
     * so the API can report "4.5 stars (12 reviews)" instead of a bare number.
     */
    long countByRatedUserId(Long userId);

    // ── NEW — used by the Admin module ──────────────────────────────────────
    // Note: findAll(Pageable) and count() are already inherited from
    // JpaRepository — not redeclared here.

    org.springframework.data.domain.Page<Rating> findByRatedUserId(Long ratedUserId, org.springframework.data.domain.Pageable pageable);

    org.springframework.data.domain.Page<Rating> findByStarsBetween(int minStars, int maxStars, org.springframework.data.domain.Pageable pageable);

    org.springframework.data.domain.Page<Rating> findByRatedUserIdAndStarsBetween(
            Long ratedUserId, int minStars, int maxStars, org.springframework.data.domain.Pageable pageable);

    @Query("SELECT AVG(r.stars) FROM Rating r")
    Optional<Double> findPlatformAverageRating();

    /**
     * Per-star counts for a user's received ratings, e.g. [[5,12],[4,3],[2,1]]
     * (star value, count) — stars with zero ratings are simply absent from the
     * result, not returned as a zero row. Used to build a real rating
     * histogram on the profile page instead of a static placeholder.
     */
    @Query("SELECT r.stars, COUNT(r) FROM Rating r WHERE r.ratedUser.id = :userId GROUP BY r.stars")
    List<Object[]> countRatingsGroupedByStarsForUser(@Param("userId") Long userId);

    /**
     * Batch fetch — every rating the given user has given, restricted to the
     * supplied trade ids, in one query. Used by GET /api/match/matches to
     * compute "have I already rated this trade" for every row at once,
     * instead of one hasUserRatedTrade() call per trade.
     */
    List<Rating> findByTradeIdInAndRaterUserId(List<Long> tradeIds, Long raterUserId);
}
