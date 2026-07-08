package com.talenttrade.backend.service.impl;

import com.talenttrade.backend.dto.response.PagedResponse;
import com.talenttrade.backend.dto.response.SkillSearchResponseDTO;
import com.talenttrade.backend.dto.response.UserSearchResponseDTO;
import com.talenttrade.backend.exception.InvalidSearchParameterException;
import com.talenttrade.backend.model.entity.Skill;
import com.talenttrade.backend.model.entity.SkillLevel;
import com.talenttrade.backend.model.entity.User;
import com.talenttrade.backend.repository.SkillRepository;
import com.talenttrade.backend.repository.UserRepository;
import com.talenttrade.backend.repository.specification.SkillSpecification;
import com.talenttrade.backend.repository.specification.UserSpecification;
import com.talenttrade.backend.service.SearchService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class SearchServiceImpl implements SearchService {

    private final SkillRepository skillRepository;
    private final UserRepository  userRepository;

    private static final Set<String> SKILL_SORT_FIELDS = Set.of("createdAt", "name");
    private static final Set<String> USER_SORT_FIELDS  = Set.of("averageRating", "fullName");
    private static final int MAX_PAGE_SIZE = 50;

    // ── Skill Search ─────────────────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<SkillSearchResponseDTO> searchSkills(String keyword, String category,
                                                              SkillLevel proficiencyLevel,
                                                              int page, int size, String sortBy) {

        String sortField = validateSkillSortField(sortBy);
        Pageable pageable = buildPageable(page, size, Sort.by(Sort.Direction.DESC, sortField));

        Specification<Skill> spec = SkillSpecification.withFilters(keyword, category, proficiencyLevel);

        // Single query: Specification filtering + EntityGraph-driven JOIN FETCH on
        // Skill.user (configured on the repository method itself — see SkillRepository).
        // No N+1 here for the owner name/id.
        Page<Skill> skillPage = skillRepository.findAll(spec, pageable);

        // The owning users are already loaded (JOIN FETCH), but their average
        // RATING is a separate aggregate that doesn't belong on Skill or User
        // at all — fetch it in ONE batched query for every owner on this page,
        // rather than one query per skill.
        List<Long> ownerIds = skillPage.getContent().stream()
                .map(s -> s.getUser().getId())
                .distinct()
                .toList();

        Map<Long, Double> ratingsByOwnerId = batchLoadAverageRatings(ownerIds);

        List<SkillSearchResponseDTO> content = skillPage.getContent().stream()
                .map(skill -> toSkillSearchResponse(skill, ratingsByOwnerId.get(skill.getUser().getId())))
                .toList();

        Page<SkillSearchResponseDTO> resultPage = new PageImpl<>(content, pageable, skillPage.getTotalElements());

        log.info("Skill search: keyword='{}' category='{}' level={} -> {} results (page {}/{})",
                keyword, category, proficiencyLevel, skillPage.getTotalElements(), page, skillPage.getTotalPages());

        return PagedResponse.fromPage(resultPage);
    }

    // ── User Search ───────────────────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<UserSearchResponseDTO> searchUsers(String keyword, String location,
                                                            Double minRating,
                                                            int page, int size, String sortBy) {

        String sortField = validateUserSortField(sortBy);

        if (minRating != null && (minRating < 0.0 || minRating > 5.0)) {
            throw new InvalidSearchParameterException("minRating must be between 0.0 and 5.0.");
        }

        Specification<User> spec = UserSpecification.withFilters(keyword, location);

        // averageRating cannot be sorted or filtered at the DB level via a
        // simple column predicate (see UserSpecification's Javadoc), so:
        //   1. If sorting by fullName -> do it in the DB, paginate normally.
        //   2. If sorting by averageRating, OR filtering by minRating -> we
        //      must load ALL matching users (un-paginated), enrich them with
        //      their average rating in one batched query, then sort/filter/
        //      paginate IN MEMORY. This is the correct tradeoff: computed
        //      aggregates that aren't real columns cannot be pushed down to
        //      the DB without a much more complex correlated-subquery
        //      Specification that would be far harder to maintain for a
        //      module of this size.
        boolean needsRatingAwareProcessing = minRating != null || sortField.equals("averageRating");

        if (!needsRatingAwareProcessing) {
            return searchUsersDbSorted(spec, page, size, sortField);
        }

        return searchUsersRatingAware(spec, minRating, page, size, sortField);
    }

    // ── User search — simple path (DB-level sort by fullName, no rating filter) ──

    private PagedResponse<UserSearchResponseDTO> searchUsersDbSorted(
            Specification<User> spec, int page, int size, String sortField) {

        Pageable pageable = buildPageable(page, size, Sort.by(Sort.Direction.ASC, sortField));
        Page<User> userPage = userRepository.findAll(spec, pageable);

        List<Long> userIds = userPage.getContent().stream().map(User::getId).toList();
        Map<Long, Double> ratingsByUserId = batchLoadAverageRatings(userIds);
        Map<Long, Long> skillCountsByUserId = batchLoadSkillCounts(userIds);

        List<UserSearchResponseDTO> content = userPage.getContent().stream()
                .map(user -> toUserSearchResponse(user,
                        ratingsByUserId.get(user.getId()),
                        skillCountsByUserId.getOrDefault(user.getId(), 0L)))
                .toList();

        Page<UserSearchResponseDTO> resultPage = new PageImpl<>(content, pageable, userPage.getTotalElements());
        return PagedResponse.fromPage(resultPage);
    }

    // ── User search — rating-aware path (minRating filter and/or averageRating sort) ──

    private PagedResponse<UserSearchResponseDTO> searchUsersRatingAware(
            Specification<User> spec, Double minRating, int page, int size, String sortField) {

        int safeSize = clampPageSize(size);
        int safePage = Math.max(page, 0);

        // Load every Specification-matching user (keyword/location only — no
        // pagination yet, since we need the full candidate set before we can
        // correctly sort/filter by the computed rating and THEN paginate).
        List<User> allMatching = userRepository.findAll(spec);

        List<Long> allIds = allMatching.stream().map(User::getId).toList();
        Map<Long, Double> ratingsByUserId = batchLoadAverageRatings(allIds);
        Map<Long, Long> skillCountsByUserId = batchLoadSkillCounts(allIds);

        List<UserSearchResponseDTO> enriched = allMatching.stream()
                .map(user -> toUserSearchResponse(user,
                        ratingsByUserId.get(user.getId()),
                        skillCountsByUserId.getOrDefault(user.getId(), 0L)))
                .collect(Collectors.toList());

        // Apply minRating filter — users with no ratings (null average) never
        // satisfy a minRating filter, regardless of threshold.
        if (minRating != null) {
            enriched = enriched.stream()
                    .filter(dto -> dto.getAverageRating() != null && dto.getAverageRating() >= minRating)
                    .collect(Collectors.toList());
        }

        // Apply sort
        if (sortField.equals("averageRating")) {
            enriched.sort(Comparator.comparing(
                    (UserSearchResponseDTO dto) -> dto.getAverageRating() == null ? -1.0 : dto.getAverageRating()
            ).reversed());
        } else {
            enriched.sort(Comparator.comparing(UserSearchResponseDTO::getFullName, String.CASE_INSENSITIVE_ORDER));
        }

        // Paginate in memory over the now-filtered-and-sorted list
        int totalElements = enriched.size();
        int fromIndex = Math.min(safePage * safeSize, totalElements);
        int toIndex = Math.min(fromIndex + safeSize, totalElements);
        List<UserSearchResponseDTO> pageContent = enriched.subList(fromIndex, toIndex);

        Pageable pageable = PageRequest.of(safePage, safeSize);
        Page<UserSearchResponseDTO> resultPage = new PageImpl<>(pageContent, pageable, totalElements);

        log.info("User search (rating-aware): minRating={} sortBy={} -> {} results (page {}/{})",
                minRating, sortField, totalElements, safePage, resultPage.getTotalPages());

        return PagedResponse.fromPage(resultPage);
    }

    // ── Batched enrichment queries (N+1 prevention) ──────────────────────────

    private Map<Long, Double> batchLoadAverageRatings(List<Long> userIds) {
        if (userIds.isEmpty()) {
            return Map.of();
        }
        List<Object[]> rows = userRepository.findAverageRatingsByUserIds(userIds);
        Map<Long, Double> result = new HashMap<>();
        for (Object[] row : rows) {
            result.put((Long) row[0], (Double) row[1]);
        }
        return result;
    }

    private Map<Long, Long> batchLoadSkillCounts(List<Long> userIds) {
        if (userIds.isEmpty()) {
            return Map.of();
        }
        List<Object[]> rows = skillRepository.countTeachSkillsByUserIds(userIds);
        Map<Long, Long> result = new HashMap<>();
        for (Object[] row : rows) {
            result.put((Long) row[0], (Long) row[1]);
        }
        return result;
    }

    // ── Mapping helpers ───────────────────────────────────────────────────────

    private SkillSearchResponseDTO toSkillSearchResponse(Skill skill, Double ownerRating) {
        User owner = skill.getUser();
        return SkillSearchResponseDTO.builder()
                .skillId(skill.getId())
                .skillName(skill.getName())
                .category(skill.getCategory())
                .proficiencyLevel(skill.getLevel().name())
                .description(skill.getDescription())
                .ownerId(owner.getId())
                .ownerName(owner.getFullName())
                .ownerRating(ownerRating)
                .build();
    }

    private UserSearchResponseDTO toUserSearchResponse(User user, Double averageRating, long skillsCount) {
        return UserSearchResponseDTO.builder()
                .userId(user.getId())
                .fullName(user.getFullName())
                .location(user.getLocation())
                .averageRating(averageRating)
                .skillsCount(skillsCount)
                .build();
    }

    // ── Validation & pagination helpers ──────────────────────────────────────

    private String validateSkillSortField(String sortBy) {
        if (sortBy == null || sortBy.isBlank()) {
            return "createdAt";
        }
        if (!SKILL_SORT_FIELDS.contains(sortBy)) {
            throw new InvalidSearchParameterException(
                    "Invalid sortBy value for skill search: '" + sortBy +
                            "'. Supported values: " + SKILL_SORT_FIELDS);
        }
        return sortBy;
    }

    private String validateUserSortField(String sortBy) {
        if (sortBy == null || sortBy.isBlank()) {
            return "fullName";
        }
        if (!USER_SORT_FIELDS.contains(sortBy)) {
            throw new InvalidSearchParameterException(
                    "Invalid sortBy value for user search: '" + sortBy +
                            "'. Supported values: " + USER_SORT_FIELDS);
        }
        return sortBy;
    }

    private Pageable buildPageable(int page, int size, Sort sort) {
        return PageRequest.of(Math.max(page, 0), clampPageSize(size), sort);
    }

    private int clampPageSize(int size) {
        if (size <= 0) {
            return 20;
        }
        return Math.min(size, MAX_PAGE_SIZE);
    }
}
