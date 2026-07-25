package com.talenttrade.backend.service;

import com.talenttrade.backend.dto.response.PagedResponse;
import com.talenttrade.backend.dto.response.SkillSearchResponseDTO;
import com.talenttrade.backend.dto.response.UserSearchResponseDTO;
import com.talenttrade.backend.model.entity.PreferredMode;
import com.talenttrade.backend.model.entity.SkillLevel;

public interface SearchService {

    /**
     * Marketplace skill search. All parameters are optional and combinable.
     *
     * @param keyword           matches skill name OR description, case-insensitive
     * @param category          exact match, case-insensitive
     * @param proficiencyLevel  exact enum match (BEGINNER / INTERMEDIATE / ADVANCED)
     * @param minExperience     inclusive lower bound on experienceInYears (NEW)
     * @param preferredMode     filters on owner.preferredMode — ONLINE/OFFLINE/BOTH (NEW)
     * @param page              zero-based page index
     * @param size              page size (server-capped at 50)
     * @param sortBy            "createdAt" | "name" | "experienceInYears"
     * @throws com.talenttrade.backend.exception.InvalidSearchParameterException
     *         if sortBy is not in the allowed set
     */
    PagedResponse<SkillSearchResponseDTO> searchSkills(
            String        keyword,
            String        category,
            SkillLevel    proficiencyLevel,
            Integer       minExperience,
            PreferredMode preferredMode,
            int page, int size, String sortBy);

    /**
     * User search. All parameters are optional and combinable.
     *
     * @param keyword    matches fullName, case-insensitive
     * @param location   exact match, case-insensitive
     * @param minRating  inclusive lower bound on average rating (0.0–5.0)
     * @param page       zero-based page index
     * @param size       page size (server-capped at 50)
     * @param sortBy     "fullName" | "averageRating"
     * @throws com.talenttrade.backend.exception.InvalidSearchParameterException
     *         if sortBy is invalid or minRating is outside 0.0–5.0
     */
    PagedResponse<UserSearchResponseDTO> searchUsers(
            String keyword, String location, Double minRating,
            int page, int size, String sortBy);
}
