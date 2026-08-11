package com.talenttrade.backend.model.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Entity
@Table(
        name = "meetings",
        indexes = {
                @Index(name = "idx_meeting_trade",        columnList = "trade_request_id"),
                @Index(name = "idx_meeting_host",         columnList = "host_user_id"),
                @Index(name = "idx_meeting_participant",  columnList = "participant_user_id"),
                @Index(name = "idx_meeting_date_status",  columnList = "meeting_date, status")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Meeting {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "trade_request_id", nullable = false)
    private TradeRequest tradeRequest;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "host_user_id", nullable = false)
    private User host;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "participant_user_id", nullable = false)
    private User participant;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(length = 1000)
    private String description;

    @Column(nullable = false)
    private LocalDate meetingDate;

    @Column(nullable = false)
    private LocalTime startTime;

    @Column(nullable = false)
    private Integer durationMinutes;

    @Column(nullable = false)
    private LocalTime endTime;

    @Column(nullable = false, length = 300)
    private String meetingLink;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private MeetingProvider meetingProvider = MeetingProvider.JITSI;

    /**
     * When the meeting link/room itself was generated. Distinct from
     * {@code createdAt} (when the Meeting row was created) so that if a
     * meeting is ever re-linked to a new room in the future, the two
     * timestamps can diverge — today they're set together, but keeping
     * them separate avoids a second schema change later.
     */
    @Column(nullable = false)
    private LocalDateTime meetingCreatedAt;

    @Column(length = 150)
    private String topic;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private MeetingStatus status = MeetingStatus.SCHEDULED;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
