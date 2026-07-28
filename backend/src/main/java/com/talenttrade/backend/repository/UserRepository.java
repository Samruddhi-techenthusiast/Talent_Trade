package com.talenttrade.backend.repository;

import com.talenttrade.backend.model.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long>,
        JpaSpecificationExecutor<User> {

    // ── Existing methods (unchanged) ──────────────────────────────────────────

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    @Query("SELECT COUNT(u) > 0 FROM User u WHERE u.id = :id AND u.enabled = true")
    boolean existsByIdAndEnabledTrue(Long id);

    // ── NEW — used by the Search module ────────────────────────────────────

    /**
     * Batched average-rating lookup for multiple users at once — the N+1 fix
     * for user search. Returns [userId, averageStars] pairs ONLY for users
     * who have at least one rating; callers must treat any userId absent
     * from this result as "no ratings yet" (null), not zero.
     */
    @Query("""
            SELECT r.ratedUser.id, AVG(r.stars)
            FROM Rating r
            WHERE r.ratedUser.id IN :userIds
            GROUP BY r.ratedUser.id
            """)
    List<Object[]> findAverageRatingsByUserIds(@Param("userIds") List<Long> userIds);

    /**
     * Used by the minRating filter: returns the ids of all users whose
     * average rating meets or exceeds the threshold. The Search service
     * intersects this id set with the Specification-filtered results,
     * since "average rating" cannot be expressed as a simple column
     * predicate (see UserSpecification's class-level Javadoc for why).
     */
    @Query("""
            SELECT r.ratedUser.id
            FROM Rating r
            GROUP BY r.ratedUser.id
            HAVING AVG(r.stars) >= :minRating
            """)
    List<Long> findUserIdsWithAverageRatingAtLeast(@Param("minRating") double minRating);

    // ── NEW — used by the Admin analytics endpoint ────────────────────────

    long countByEnabledTrue();

    long countByEnabledFalse();

    long countByCreatedAtAfter(java.time.LocalDateTime after);
}
