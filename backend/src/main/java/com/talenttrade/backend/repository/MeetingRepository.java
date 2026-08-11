package com.talenttrade.backend.repository;

import com.talenttrade.backend.model.entity.Meeting;
import com.talenttrade.backend.model.entity.MeetingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface MeetingRepository extends JpaRepository<Meeting, Long> {

    @Query("""
            SELECT m FROM Meeting m
            WHERE (m.host.id = :userId OR m.participant.id = :userId)
            ORDER BY m.meetingDate DESC, m.startTime DESC
            """)
    List<Meeting> findAllByUserId(@Param("userId") Long userId);

    @Query("""
            SELECT m FROM Meeting m
            WHERE (m.host.id = :userId OR m.participant.id = :userId)
              AND m.status IN ('SCHEDULED', 'RESCHEDULED')
              AND m.meetingDate >= :today
            ORDER BY m.meetingDate ASC, m.startTime ASC
            """)
    List<Meeting> findUpcomingByUserId(
            @Param("userId") Long userId,
            @Param("today")  LocalDate today
    );

    @Query("""
            SELECT m FROM Meeting m
            WHERE (m.host.id = :userId OR m.participant.id = :userId)
              AND m.status = 'COMPLETED'
            ORDER BY m.meetingDate DESC, m.startTime DESC
            """)
    List<Meeting> findCompletedByUserId(@Param("userId") Long userId);

    @Query("""
            SELECT m FROM Meeting m
            WHERE m.tradeRequest.id = :tradeId
            ORDER BY m.meetingDate ASC, m.startTime ASC
            """)
    List<Meeting> findByTradeRequestId(@Param("tradeId") Long tradeId);

    @Query("""
            SELECT m FROM Meeting m
            WHERE m.id = :meetingId
              AND (m.host.id = :userId OR m.participant.id = :userId)
            """)
    Optional<Meeting> findByIdAndUserId(
            @Param("meetingId") Long meetingId,
            @Param("userId")    Long userId
    );

    List<Meeting> findByMeetingDateAndStatus(LocalDate date, MeetingStatus status);

    /**
     * Batch fetch — all meetings tied to any of the given trades, in one query.
     * Used by GET /api/match/matches to avoid an N+1 (one query per trade)
     * when attaching a meeting link to each match row.
     */
    List<Meeting> findByTradeRequestIdIn(List<Long> tradeRequestIds);
}
