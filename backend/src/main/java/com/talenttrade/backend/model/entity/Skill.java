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
                @Index(name = "idx_skill_user_id", columnList = "user_id"),
                @Index(name = "idx_skill_name_type", columnList = "name, skill_type"),
                // NEW — supports category filtering in the Search module
                @Index(name = "idx_skill_category", columnList = "category")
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

    /**
     * NEW — broad grouping for search/filter (e.g. "Programming", "Design",
     * "Music", "Language"). Nullable for backward compatibility with skills
     * created before this column existed; the search module treats a null
     * category as simply excluded from any category filter.
     */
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

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
