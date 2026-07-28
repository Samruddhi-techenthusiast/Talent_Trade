package com.talenttrade.backend.dto.response;

import com.talenttrade.backend.model.entity.Skill;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/** Admin-facing skill view — includes owner identity for moderation context. */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminSkillResponseDTO {

    private Long id;
    private String name;
    private String category;
    private String description;
    private String level;
    private Integer experienceInYears;
    private String skillType;

    private Long ownerId;
    private String ownerName;
    private String ownerEmail;

    private LocalDateTime createdAt;

    public static AdminSkillResponseDTO fromEntity(Skill skill) {
        return AdminSkillResponseDTO.builder()
                .id(skill.getId())
                .name(skill.getName())
                .category(skill.getCategory())
                .description(skill.getDescription())
                .level(skill.getLevel() != null ? skill.getLevel().name() : null)
                .experienceInYears(skill.getExperienceInYears())
                .skillType(skill.getSkillType().name())
                .ownerId(skill.getUser().getId())
                .ownerName(skill.getUser().getFullName())
                .ownerEmail(skill.getUser().getEmail())
                .createdAt(skill.getCreatedAt())
                .build();
    }
}
