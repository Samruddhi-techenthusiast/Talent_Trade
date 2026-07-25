package com.talenttrade.backend.controller;

import com.talenttrade.backend.dto.response.PagedResponse;
import com.talenttrade.backend.dto.response.SkillSearchResponseDTO;
import com.talenttrade.backend.dto.response.UserSearchResponseDTO;
import com.talenttrade.backend.model.entity.PreferredMode;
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
     * Marketplace skill search. All query params are optional and freely combinable.
     *
     * Params:
     *   keyword           - matches skill name OR description (case-insensitive)
     *   category           - exact match (case-insensitive)
     *   proficiencyLevel    - BEGINNER | INTERMEDIATE | ADVANCED
     *   minExperience      - minimum years of experience, inclusive (NEW)
     *   preferredMode      - ONLINE | OFFLINE | BOTH (NEW)
     *   page               - zero-based, default 0
     *   size               - default 20, server-capped at 50
     *   sortBy             - createdAt (default) | name | experienceInYears (NEW)
     *
     * Examples:
     *   GET /api/search/skills?keyword=java
     *   GET /api/search/skills?category=Programming&minExperience=3
     *   GET /api/search/skills?keyword=spring&preferredMode=ONLINE&sortBy=experienceInYears
     *   GET /api/search/skills?keyword=react&page=1&size=10
     */
    @GetMapping("/skills")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<PagedResponse<SkillSearchResponseDTO>> searchSkills(
            @RequestParam(required = false)               String        keyword,
            @RequestParam(required = false)               String        category,
            @RequestParam(required = false)               SkillLevel    proficiencyLevel,
            @RequestParam(required = false)               Integer       minExperience,
            @RequestParam(required = false)               PreferredMode preferredMode,
            @RequestParam(defaultValue = "0")             int           page,
            @RequestParam(defaultValue = "20")            int           size,
            @RequestParam(required = false)               String        sortBy) {

        log.info("GET /api/search/skills keyword='{}' category='{}' level={} " +
                        "minExp={} mode={} page={} size={} sortBy={}",
                keyword, category, proficiencyLevel,
                minExperience, preferredMode, page, size, sortBy);

        return ResponseEntity.ok(
                searchService.searchSkills(
                        keyword, category, proficiencyLevel,
                        minExperience, preferredMode,
                        page, size, sortBy)
        );
    }

    /**
     * GET /api/search/users
     *
     * All query params optional and freely combinable.
     *
     * Params:
     *   keyword     - matches fullName (case-insensitive)
     *   location    - exact match (case-insensitive)
     *   minRating   - inclusive lower bound 0.0–5.0
     *   page        - zero-based, default 0
     *   size        - default 20, server-capped at 50
     *   sortBy      - fullName (default) | averageRating
     *
     * Examples:
     *   GET /api/search/users?keyword=rahul
     *   GET /api/search/users?location=Pune&minRating=4
     *   GET /api/search/users?sortBy=averageRating&size=10
     */
    @GetMapping("/users")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<PagedResponse<UserSearchResponseDTO>> searchUsers(
            @RequestParam(required = false)    String keyword,
            @RequestParam(required = false)    String location,
            @RequestParam(required = false)    Double minRating,
            @RequestParam(defaultValue = "0")  int    page,
            @RequestParam(defaultValue = "20") int    size,
            @RequestParam(required = false)    String sortBy) {

        log.info("GET /api/search/users keyword='{}' location='{}' " +
                        "minRating={} page={} size={} sortBy={}",
                keyword, location, minRating, page, size, sortBy);

        return ResponseEntity.ok(
                searchService.searchUsers(keyword, location, minRating, page, size, sortBy)
        );
    }
}
