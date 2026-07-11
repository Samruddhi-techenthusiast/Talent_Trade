package com.talenttrade.backend.model.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "skills",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_user_skill_name_type",
                        columnNames = {"user_id", "name", "skill_type"}
                )
        },
        indexes = {
                @Index(name = "idx_skill_user_id",  columnList = "user_id"),
                @Index(name = "idx_skill_name_type", columnList = "name, skill_type"),
                @Index(name = "idx_skill_category",  columnList = "category")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Skill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(length = 60)
    private String category;

    @Column(length = 1000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private SkillLevel level;

    @Column(nullable = false)
    private Integer experienceInYears;

    @Enumerated(EnumType.STRING)
    @Column(name = "skill_type", nullable = false, length = 10)
    @Builder.Default
    private SkillType skillType = SkillType.TEACH;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    // ── Image fields (Feature 2) ──────────────────────────────────────────────

    /**
     * CDN URL returned by Cloudinary after upload.
     * Used by the frontend to display the skill image.
     * Nullable — most skills will not have an image initially.
     */
    @Column(name = "image_url", length = 500)
    private String imageUrl;

    /**
     * Cloudinary internal asset identifier.
     * Required to delete or replace the image via the Cloudinary API.
     * Stored separately from imageUrl so we can clean up cloud storage
     * when the user uploads a new image or deletes the skill entirely.
     */
    @Column(name = "image_public_id", length = 300)
    private String imagePublicId;

    // ── Audit fields ──────────────────────────────────────────────────────────

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
