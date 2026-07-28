package com.talenttrade.backend.model.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "users",
        uniqueConstraints = { @UniqueConstraint(columnNames = "email") },
        indexes = {
                @Index(name = "idx_user_email",    columnList = "email"),
                /*
                 * NEW: location is used as a WHERE-clause filter in the marketplace
                 * query (UserSpecification.withFilters).  Without an index every
                 * location search requires a full-table scan; with the index MySQL
                 * can use a ref scan regardless of table size.
                 */
                @Index(name = "idx_user_location", columnList = "location"),
                /*
                 * NEW: preferred_mode is used as a filter in SkillSpecification
                 * when the caller passes preferredMode.  Low-cardinality columns
                 * (3 possible values) benefit from an index when combined with
                 * other high-selectivity predicates in a compound query.
                 */
                @Index(name = "idx_user_preferred_mode", columnList = "preferred_mode")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    @Column(nullable = false)
    @Builder.Default
    private boolean enabled = true;

    /**
     * Block audit trail — populated by AdminServiceImpl.blockUser, cleared
     * by unblockUser. All nullable since most users are never blocked.
     */
    @Column(name = "blocked_reason", length = 500)
    private String blockedReason;

    @Column(name = "blocked_at")
    private LocalDateTime blockedAt;

    @Column(name = "blocked_by_admin_id")
    private Long blockedByAdminId;

    @Column(nullable = false)
    @Builder.Default
    private boolean emailVerified = false;

    // ── Profile fields ────────────────────────────────────────────────────────

    @Column(columnDefinition = "TEXT")
    private String bio;

    @Column(length = 150)
    private String location;

    @Column(length = 500)
    private String profileImageUrl;

    @Column(length = 300)
    private String profileImagePublicId;

    @Column(length = 300)
    private String linkedinUrl;

    @Column(length = 300)
    private String githubUrl;

    /**
     * NEW: A short human-readable description of when the user is available.
     * Examples: "Weekday evenings 7-10 PM IST", "Weekends only"
     * Free-form text — no normalization needed for a portfolio project.
     */
    @Column(length = 200)
    private String availability;

    /**
     * NEW: Whether the user prefers online, offline, or either mode.
     * Used as a marketplace filter and shown on skill result cards.
     * Hibernate adds the column automatically via ddl-auto=update.
     */
    @Enumerated(EnumType.STRING)
    @Column(name = "preferred_mode", length = 10)
    private PreferredMode preferredMode;

    // ── Audit fields ──────────────────────────────────────────────────────────

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
