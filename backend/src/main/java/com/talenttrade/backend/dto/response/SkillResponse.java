package com.talenttrade.backend.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.talenttrade.backend.model.entity.Skill;
import com.talenttrade.backend.model.entity.SkillLevel;
import com.talenttrade.backend.model.entity.SkillType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class SkillResponse {

    private Long          id;
    private String        name;
    private SkillLevel    level;
    private Integer       experienceInYears;
    private Long          userId;

    /**
     * FIX: skillType was missing from fromEntity().
     * The frontend filters skills into "I Can Teach" and "I Want to Learn"
     * sections using:  skills.filter(s => s.skillType === "TEACH")
     * Without this field the filter always returned empty arrays, so skills
     * were saved to the database but never displayed on the Skills page.
     */
    private SkillType skillType;

    /**
     * FIX: category was missing.
     * The Skill entity has a category field but it was never mapped here,
     * so category-based search always returned no results and the category
     * was silently dropped when displaying skill cards.
     */
    private String category;

    /**
     * FIX: imageUrl was missing.
     * SkillCard.jsx displays the image with:  imageUrl ? <img src={imageUrl}> : placeholder
     * Without this field the image was never displayed even after a successful upload.
     */
    private String imageUrl;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    /**
     * Converts a Skill entity to SkillResponse DTO.
     * All fields are now mapped — none are silently dropped.
     */
    public static SkillResponse fromEntity(Skill skill) {
        return SkillResponse.builder()
                .id(skill.getId())
                .name(skill.getName())
                .level(skill.getLevel())
                .experienceInYears(skill.getExperienceInYears())
                .userId(skill.getUser().getId())
                .skillType(skill.getSkillType())      // FIX: was missing
                .category(skill.getCategory())        // FIX: was missing
                .imageUrl(skill.getImageUrl())        // FIX: was missing
                .createdAt(skill.getCreatedAt())
                .updatedAt(skill.getUpdatedAt())
                .build();
    }
}
