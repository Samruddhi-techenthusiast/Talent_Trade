package com.talenttrade.backend.repository;

import com.talenttrade.backend.model.entity.TradeRequest;
import com.talenttrade.backend.model.entity.TradeStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TradeRequestRepository extends JpaRepository<TradeRequest, Long>,
        JpaSpecificationExecutor<TradeRequest> {

    List<TradeRequest> findBySenderIdOrderByCreatedAtDesc(Long senderId);

    List<TradeRequest> findByReceiverIdOrderByCreatedAtDesc(Long receiverId);

    List<TradeRequest> findByStatus(TradeStatus status);

    @Query("""
            SELECT t FROM TradeRequest t
            WHERE t.sender.id = :userId OR t.receiver.id = :userId
            ORDER BY t.createdAt DESC
            """)
    List<TradeRequest> findBySenderIdOrReceiverId(@Param("userId") Long userId);

    @Query("""
            SELECT COUNT(t) > 0 FROM TradeRequest t
            WHERE t.sender.id = :senderId
              AND t.receiver.id = :receiverId
              AND t.status IN :activeStatuses
            """)
    boolean existsActiveTradeBetween(@Param("senderId") Long senderId,
                                     @Param("receiverId") Long receiverId,
                                     @Param("activeStatuses") List<TradeStatus> activeStatuses);

    boolean existsBySenderIdAndReceiverIdAndStatus(Long senderId, Long receiverId, TradeStatus status);

    /**
     * NEW: Counts completed trades for a user (as either sender or receiver).
     * Displayed on the public profile as social proof — "12 completed trades".
     *
     * Uses a single COUNT query rather than loading all trades into memory,
     * which is the correct approach for a value that's only used for display.
     */
    @Query("""
            SELECT COUNT(t) FROM TradeRequest t
            WHERE (t.sender.id = :userId OR t.receiver.id = :userId)
              AND t.status = 'COMPLETED'
            """)
    long countCompletedTradesByUserId(@Param("userId") Long userId);

    // ── NEW — used by the Admin module ──────────────────────────────────────

    /**
     * Guard used before allowing an admin to hard-delete a skill: a skill
     * referenced by any trade (as offered or requested) cannot be removed
     * without violating the FK constraint on trade_requests. AdminServiceImpl
     * checks this first and returns a clear 409 instead of letting the
     * DataIntegrityViolationException bubble up as an ugly 500.
     */
    boolean existsByOfferedSkillIdOrRequestedSkillId(Long offeredSkillId, Long requestedSkillId);

    long countByStatus(TradeStatus status);

    long countByCreatedAtAfter(java.time.LocalDateTime after);
}
