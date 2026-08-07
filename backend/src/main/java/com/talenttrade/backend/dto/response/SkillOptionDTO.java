package com.talenttrade.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * A minimal (id, name) pair for a skill.
 *
 * Used inside {@link UserMatchResponseDTO} so the frontend has an actual
 * skill id to send back as {@code requestedSkillId} when creating a trade
 * request — the plain skill name alone isn't enough to build a valid
 * CreateTradeRequestDTO.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SkillOptionDTO {
    private Long id;
    private String name;
}
