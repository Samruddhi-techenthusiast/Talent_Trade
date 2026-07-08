package com.talenttrade.backend.service;

import com.talenttrade.backend.dto.response.PagedResponse;
import com.talenttrade.backend.dto.response.SkillSearchResponseDTO;
import com.talenttrade.backend.dto.response.UserSearchResponseDTO;
import com.talenttrade.backend.model.entity.SkillLevel;

public interface SearchService {

    /**
     * Searches skills with optional keyword/category/proficiencyLevel filters,
     * combinable freely (all are AND-ed together when present).
     *
     * @param keyword           matches skill name OR description, case-insensitive; null = no filter
     * @param category          exact match, case-insensitive; null = no filter
     * @param proficiencyLevel  exact match; null = no filter
     * @param page              zero-based page index
     * @param size              page size (server-capped — see SearchController)
     * @param sortBy            one of: "createdAt", "name" — validated against an allow-list
     * @throws com.talenttrade.backend.exception.InvalidSearchParameterException
     *         if sortBy is not a supported field
     */
    PagedResponse<SkillSearchResponseDTO> searchSkills(String keyword, String category,
                                                       SkillLevel proficiencyLevel,
                                                       int page, int size, String sortBy);

    /**
     * Searches users with optional keyword/location/minRating filters,
     * combinable freely (all are AND-ed together when present).
     *
     * @param keyword    matches fullName, case-insensitive; null = no filter
     * @param location   exact match, case-insensitive; null = no filter
     * @param minRating  inclusive lower bound on average rating (0.0–5.0); null = no filter
     * @param page       zero-based page index
     * @param size       page size (server-capped)
     * @param sortBy     one of: "averageRating", "fullName" — validated against an allow-list
     * @throws com.talenttrade.backend.exception.InvalidSearchParameterException
     *         if sortBy is not a supported field, or minRating is outside 0.0–5.0
     */
    PagedResponse<UserSearchResponseDTO> searchUsers(String keyword, String location,
                                                     Double minRating,
                                                     int page, int size, String sortBy);
}
