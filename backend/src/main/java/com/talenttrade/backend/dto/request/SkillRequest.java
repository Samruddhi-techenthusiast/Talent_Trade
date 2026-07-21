package com.talenttrade.backend.dto.request;

import com.talenttrade.backend.model.entity.SkillLevel;
import com.talenttrade.backend.model.entity.SkillType;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class SkillRequest {

    @NotBlank(message = "Skill name is required")
    @Size(min = 1, max = 100, message = "Skill name must be between 1 and 100 characters")
    private String name;

    /**
     * FIX: Added @NotNull.
     * Without this, sending a request without skillType silently passed null
     * into SkillServiceImpl.addSkill() which then called
     * skillRepository.existsByUserIdAndNameIgnoreCaseAndSkillType(..., null)
     * producing either a NullPointerException or an incorrect result.
     * With @NotNull the validation fails early with a clear 400 error.
     */
    @NotNull(message = "Skill type is required (TEACH or LEARN)")
    private SkillType skillType;

    @NotNull(message = "Skill level is required (BEGINNER, INTERMEDIATE, ADVANCED)")
    private SkillLevel level;

    @NotNull(message = "Experience in years is required")
    @Min(value = 0,  message = "Experience cannot be negative")
    @Max(value = 50, message = "Experience in years cannot exceed 50")
    private Integer experienceInYears;

    /**
     * FIX: Added category field.
     * The Skill entity has a category column but it was never in the request DTO.
     * Every skill was saved with category = null, so category-based search
     * always returned empty results.
     */
    @Size(max = 60, message = "Category cannot exceed 60 characters")
    private String category;

    /**
     * Optional description for the skill.
     */
    @Size(max = 1000, message = "Description cannot exceed 1000 characters")
    private String description;
}
