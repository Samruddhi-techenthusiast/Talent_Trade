package com.talenttrade.backend.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.talenttrade.backend.model.entity.User;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Admin-facing user view — includes fields (email, enabled/blocked status,
 * block audit trail) that are intentionally excluded from the public
 * UserProfileResponse / UserSearchResponseDTO used elsewhere in the app.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class AdminUserResponseDTO {

    private Long id;
    private String fullName;
    private String email;
    private String role;
    private String location;

    private boolean enabled;
    private String blockedReason;
    private LocalDateTime blockedAt;
    private Long blockedByAdminId;

    private long skillsCount;
    private long completedTradesCount;

    private LocalDateTime createdAt;

    public static AdminUserResponseDTO fromEntity(User user, long skillsCount, long completedTradesCount) {
        return AdminUserResponseDTO.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .role(user.getRole().name())
                .location(user.getLocation())
                .enabled(user.isEnabled())
                .blockedReason(user.getBlockedReason())
                .blockedAt(user.getBlockedAt())
                .blockedByAdminId(user.getBlockedByAdminId())
                .skillsCount(skillsCount)
                .completedTradesCount(completedTradesCount)
                .createdAt(user.getCreatedAt())
                .build();
    }
}
