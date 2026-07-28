package com.talenttrade.backend.model.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "ratings",
        uniqueConstraints = {
                // A rater can only rate a given trade once — enforced at the DB level,
                // not just in application code. This is the final safety net that makes
                // DuplicateRatingException a defence-in-depth layer, not the only guard.
                @UniqueConstraint(
                        name = "uk_trade_rater",
                        columnNames = {"trade_id", "rater_user_id"}
                )
        },
        indexes = {
                @Index(name = "idx_rating_rated_user", columnList = "rated_user_id"),
                @Index(name = "idx_rating_trade",      columnList = "trade_id")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Rating {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * The user GIVING the rating (the authenticated caller).
     */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "rater_user_id", nullable = false)
    private User raterUser;

    /**
     * The user BEING rated — must be the other participant in the trade.
     */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "rated_user_id", nullable = false)
    private User ratedUser;

    /**
     * The completed trade this rating is tied to.
     * One trade can have at most two ratings (one from each participant).
     */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "trade_id", nullable = false)
    private TradeRequest trade;

    // ── Overall rating ────────────────────────────────────────────────────────

    /**
     * Overall star rating, 1–5. Used in AVG() for the user's public rating score.
     */
    @Column(nullable = false)
    private Integer stars;

    /**
     * Optional free-text review. Null means no comment — the frontend
     * should not render the review block at all rather than showing an empty string.
     */
    @Column(length = 1000)
    private String comment;

    // ── Dimension ratings (NEW) ───────────────────────────────────────────────

    /**
     * NEW: Communication rating, 1–5.
     * Reflects how well the user communicated during the trade
     * (response time, clarity, scheduling coordination).
     *
     * Nullable — not required. The UI shows it only when the rater fills it in.
     * Hibernate adds the column via ddl-auto=update on next startup.
     */
    @Column(name = "communication")
    private Integer communication;

    /**
     * NEW: Knowledge/skill quality rating, 1–5.
     * Reflects how knowledgeable the user was about the skill they offered.
     * This is the core metric for a skill-barter platform.
     *
     * Nullable — not required.
     */
    @Column(name = "knowledge")
    private Integer knowledge;

    /**
     * NEW: Would the rater recommend this user to others?
     * A simple boolean — stored as TINYINT(1) in MySQL.
     *
     * Nullable — not required. True/false/null treated as yes/no/not answered.
     */
    @Column(name = "would_recommend")
    private Boolean wouldRecommend;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
}
