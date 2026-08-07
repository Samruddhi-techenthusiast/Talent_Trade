package com.talenttrade.backend.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class UserMatchResponseDTO {

    private Long   userId;
    private String userName;

    /** Total computed score — higher means a better trade match. */
    private int matchingScore;

    /**
     * Skills the CANDIDATE can TEACH that the current user wants to LEARN.
     * Label: "They can teach you". Carries skill ids (not just names) so the
     * frontend can send a valid requestedSkillId when creating a trade request.
     */
    private List<SkillOptionDTO> matchedTeachSkills;

    /**
     * Skills the CANDIDATE wants to LEARN that the current user can TEACH.
     * Label: "They want to learn from you"
     */
    private List<SkillOptionDTO> matchedLearnSkills;

    /**
     * NEW: Candidate's location — shown on the match card.
     * Populated in MatchingServiceImpl.computeMatch() from candidate.getLocation().
     */
    private String location;

    /**
     * NEW: Candidate's profile image URL from Cloudinary.
     * Shown as the avatar on the match card instead of generated initials.
     */
    private String profileImageUrl;

    /**
     * NEW: Candidate's availability text, e.g. "Weekday evenings 7-10 PM".
     * Shown on the match card so the current user can assess fit immediately.
     */
    private String availability;
}
