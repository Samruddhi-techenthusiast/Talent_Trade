package com.talenttrade.backend.controller;

import com.talenttrade.backend.dto.response.PagedResponse;
import com.talenttrade.backend.dto.response.SkillSearchResponseDTO;
import com.talenttrade.backend.dto.response.UserSearchResponseDTO;
import com.talenttrade.backend.model.entity.SkillLevel;
import com.talenttrade.backend.service.SearchService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api/search")
@RequiredArgsConstructor
public class SearchController {

    private final SearchService searchService;

    /**
     * GET /api/search/skills
     *
     * Query params (all optional, freely combinable):
     *   keyword           - matches skill name OR description
     *   category           - exact match (case-insensitive)
     *   proficiencyLevel    - BEGINNER | INTERMEDIATE | ADVANCED
     *   page (default 0)
     *   size (default 20, capped at 50)
     *   sortBy             - "createdAt" (default) | "name"
     *
     * Examples:
     *   GET /api/search/skills?keyword=java
     *   GET /api/search/skills?category=Programming
     *   GET /api/search/skills?keyword=spring&category=Programming&sortBy=name
     */
    @GetMapping("/skills")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<PagedResponse<SkillSearchResponseDTO>> searchSkills(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) SkillLevel proficiencyLevel,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String sortBy) {

        log.info("GET /api/search/skills keyword='{}' category='{}' level={} page={} size={} sortBy={}",
                keyword, category, proficiencyLevel, page, size, sortBy);

        PagedResponse<SkillSearchResponseDTO> result =
                searchService.searchSkills(keyword, category, proficiencyLevel, page, size, sortBy);

        return ResponseEntity.ok(result);
    }

    /**
     * GET /api/search/users
     *
     * Query params (all optional, freely combinable):
     *   keyword     - matches fullName
     *   location    - exact match (case-insensitive)
     *   minRating   - inclusive lower bound, 0.0–5.0
     *   page (default 0)
     *   size (default 20, capped at 50)
     *   sortBy      - "fullName" (default) | "averageRating"
     *
     * Examples:
     *   GET /api/search/users?keyword=john
     *   GET /api/search/users?location=Pune
     *   GET /api/search/users?minRating=4
     */
    @GetMapping("/users")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<PagedResponse<UserSearchResponseDTO>> searchUsers(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) Double minRating,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String sortBy) {

        log.info("GET /api/search/users keyword='{}' location='{}' minRating={} page={} size={} sortBy={}",
                keyword, location, minRating, page, size, sortBy);

        PagedResponse<UserSearchResponseDTO> result =
                searchService.searchUsers(keyword, location, minRating, page, size, sortBy);

        return ResponseEntity.ok(result);
    }
}
