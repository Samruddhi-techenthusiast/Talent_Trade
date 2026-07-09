package com.talenttrade.backend.model.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "users",
        uniqueConstraints = { @UniqueConstraint(columnNames = "email") }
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

    // ── Profile fields ────────────────────────────────────────────────────────

    @Column(columnDefinition = "TEXT")
    private String bio;

    @Column(length = 150)
    private String location;

    /**
     * The CDN URL returned by Cloudinary — used for displaying the image.
     * Example: https://res.cloudinary.com/your-cloud/image/upload/...
     */
    @Column(length = 500)
    private String profileImageUrl;

    /**
     * NEW: Cloudinary's internal asset identifier.
     * Required to delete or update the image via the Cloudinary API.
     * Without this, old images accumulate in cloud storage forever.
     * Example: talent-trade/profiles/a1b2c3d4-...
     */
    @Column(length = 300)
    private String profileImagePublicId;

    @Column(length = 300)
    private String linkedinUrl;

    @Column(length = 300)
    private String githubUrl;

    // ── Audit fields ──────────────────────────────────────────────────────────

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
