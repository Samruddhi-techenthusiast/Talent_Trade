package com.talenttrade.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

/** Platform-wide metrics for the admin analytics dashboard. */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnalyticsResponseDTO {

    private long totalUsers;
    private long activeUsers;
    private long blockedUsers;
    private long newUsersLast7Days;
    private long newUsersLast30Days;

    private long totalSkills;
    private long teachSkillsCount;
    private long learnSkillsCount;

    private long totalTrades;
    private Map<String, Long> tradesByStatus;
    private long newTradesLast7Days;

    private long totalReviews;
    private Double platformAverageRating;
}
