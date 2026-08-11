package com.talenttrade.backend.service;

import com.talenttrade.backend.dto.response.MatchResponseDTO;
import com.talenttrade.backend.dto.response.UserMatchResponseDTO;
import com.talenttrade.backend.security.UserPrincipal;

import java.util.List;

public interface MatchingService {

    /**
     * Computes skill-trade match recommendations for the currently
     * authenticated user against every other active user in the system.
     *
     * Scoring (see MatchingServiceImpl for the authoritative logic):
     *   +50  candidate teaches a skill the current user wants to learn
     *   +50  candidate wants to learn a skill the current user teaches
     *   +10  each additional overlapping skill match beyond the first on each side
     *   +20  candidate is in the same location as the current user (bonus)
     *
     * @param currentUser resolved from JWT
     * @return top matches sorted by score descending, capped at 10 results,
     *         excluding candidates with a score of 0 (no overlap at all)
     */
    List<UserMatchResponseDTO> getRecommendedUsers(UserPrincipal currentUser);

    /**
     * Returns every trade request the current user is a participant in
     * (as sender or receiver, any status), each enriched with its most
     * relevant scheduled meeting (if any) and whether the current user has
     * already rated it. This is distinct from getRecommendedUsers(), which
     * surfaces candidates the user hasn't traded with yet — this method
     * surfaces the user's actual established trade relationships.
     *
     * @param currentUser resolved from JWT
     * @return matches sorted newest-first
     */
    List<MatchResponseDTO> getMyMatches(UserPrincipal currentUser);
}