package com.talenttrade.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserSearchResponseDTO {

    private Long userId;
    private String fullName;
    private String location;

    /** Nullable — null means the user has no ratings yet, distinct from a real 0.0 average. */
    private Double averageRating;

    private long skillsCount;
}
