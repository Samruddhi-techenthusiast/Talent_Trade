package com.talenttrade.backend.service.impl;

import com.talenttrade.backend.dto.request.BlockUserRequest;
import com.talenttrade.backend.dto.response.*;
import com.talenttrade.backend.exception.AdminActionNotAllowedException;
import com.talenttrade.backend.exception.ResourceNotFoundException;
import com.talenttrade.backend.exception.SkillInUseException;
import com.talenttrade.backend.model.entity.*;
import com.talenttrade.backend.repository.*;
import com.talenttrade.backend.repository.specification.AdminSkillSpecification;
import com.talenttrade.backend.repository.specification.AdminTradeSpecification;
import com.talenttrade.backend.repository.specification.AdminUserSpecification;
import com.talenttrade.backend.security.UserPrincipal;
import com.talenttrade.backend.service.AdminService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private final UserRepository userRepository;
    private final SkillRepository skillRepository;
    private final RatingRepository ratingRepository;
    private final TradeRequestRepository tradeRequestRepository;

    private static final int MAX_PAGE_SIZE = 50;

    // ── Users ────────────────────────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<AdminUserResponseDTO> searchUsers(
            String keyword, String location, Boolean enabled, int page, int size, String sortBy) {

        Sort sort = "email".equalsIgnoreCase(sortBy)
                ? Sort.by(Sort.Direction.ASC, "email")
                : Sort.by(Sort.Direction.DESC, "createdAt");

        Pageable pageable = buildPageable(page, size, sort);

        Page<User> users = userRepository.findAll(
                AdminUserSpecification.withFilters(keyword, location, enabled), pageable);

        List<Long> userIds = users.getContent().stream().map(User::getId).toList();

        Map<Long, Long> skillCounts = userIds.isEmpty() ? Map.of() : skillRepository
                .countTeachSkillsByUserIds(userIds).stream()
                .collect(java.util.stream.Collectors.toMap(
                        row -> (Long) row[0], row -> (Long) row[1]));

        Page<AdminUserResponseDTO> mapped = users.map(user -> AdminUserResponseDTO.fromEntity(
                user,
                skillCounts.getOrDefault(user.getId(), 0L),
                tradeRequestRepository.countCompletedTradesByUserId(user.getId())
        ));

        return PagedResponse.fromPage(mapped);
    }

    @Override
    @Transactional
    public AdminUserResponseDTO blockUser(Long userId, BlockUserRequest request, UserPrincipal admin) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id=" + userId));

        if (user.getId().equals(admin.getId())) {
            throw new AdminActionNotAllowedException("You cannot block your own account.");
        }
        if (user.getRole() == Role.ROLE_ADMIN) {
            throw new AdminActionNotAllowedException("Admin accounts cannot be blocked through this endpoint.");
        }

        user.setEnabled(false);
        user.setBlockedReason(request != null ? request.getReason() : null);
        user.setBlockedAt(LocalDateTime.now());
        user.setBlockedByAdminId(admin.getId());
        userRepository.save(user);

        log.warn("User id={} blocked by admin id={} reason='{}'", userId, admin.getId(),
                request != null ? request.getReason() : null);

        return AdminUserResponseDTO.fromEntity(
                user,
                skillRepository.countByUserId(user.getId()),
                tradeRequestRepository.countCompletedTradesByUserId(user.getId())
        );
    }

    @Override
    @Transactional
    public AdminUserResponseDTO unblockUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id=" + userId));

        user.setEnabled(true);
        user.setBlockedReason(null);
        user.setBlockedAt(null);
        user.setBlockedByAdminId(null);
        userRepository.save(user);

        log.info("User id={} unblocked", userId);

        return AdminUserResponseDTO.fromEntity(
                user,
                skillRepository.countByUserId(user.getId()),
                tradeRequestRepository.countCompletedTradesByUserId(user.getId())
        );
    }

    // ── Skills ───────────────────────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<AdminSkillResponseDTO> searchSkills(
            String keyword, String category, SkillType skillType, Long userId, int page, int size) {

        Pageable pageable = buildPageable(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));

        Page<Skill> skills = skillRepository.findAll(
                AdminSkillSpecification.withFilters(keyword, category, skillType, userId), pageable);

        return PagedResponse.fromPage(skills.map(AdminSkillResponseDTO::fromEntity));
    }

    @Override
    @Transactional
    public void deleteSkill(Long skillId) {
        Skill skill = skillRepository.findById(skillId)
                .orElseThrow(() -> new ResourceNotFoundException("Skill not found with id=" + skillId));

        if (tradeRequestRepository.existsByOfferedSkillIdOrRequestedSkillId(skillId, skillId)) {
            throw new SkillInUseException(
                    "This skill is referenced by one or more trades and cannot be deleted. " +
                    "Consider resolving or cancelling those trades first.");
        }

        skillRepository.delete(skill);
        log.warn("Skill id={} ('{}') deleted by admin", skillId, skill.getName());
    }

    // ── Reviews ──────────────────────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<AdminReviewResponseDTO> listReviews(
            Long ratedUserId, Integer minStars, Integer maxStars, int page, int size) {

        Pageable pageable = buildPageable(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));

        int lo = minStars != null ? minStars : 1;
        int hi = maxStars != null ? maxStars : 5;

        Page<Rating> ratings;
        if (ratedUserId != null && (minStars != null || maxStars != null)) {
            ratings = ratingRepository.findByRatedUserIdAndStarsBetween(ratedUserId, lo, hi, pageable);
        } else if (ratedUserId != null) {
            ratings = ratingRepository.findByRatedUserId(ratedUserId, pageable);
        } else if (minStars != null || maxStars != null) {
            ratings = ratingRepository.findByStarsBetween(lo, hi, pageable);
        } else {
            ratings = ratingRepository.findAll(pageable);
        }

        return PagedResponse.fromPage(ratings.map(AdminReviewResponseDTO::fromEntity));
    }

    @Override
    @Transactional
    public void deleteReview(Long reviewId) {
        Rating rating = ratingRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found with id=" + reviewId));

        ratingRepository.delete(rating);
        log.warn("Review id={} (trade id={}) deleted by admin", reviewId, rating.getTrade().getId());
    }

    // ── Trades ───────────────────────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<TradeResponseDTO> monitorTrades(TradeStatus status, Long userId, int page, int size) {
        Pageable pageable = buildPageable(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));

        Page<TradeRequest> trades = tradeRequestRepository.findAll(
                AdminTradeSpecification.withFilters(status, userId), pageable);

        return PagedResponse.fromPage(trades.map(TradeResponseDTO::fromEntity));
    }

    // ── Analytics ────────────────────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public AnalyticsResponseDTO getAnalytics() {
        LocalDateTime sevenDaysAgo = LocalDateTime.now().minusDays(7);
        LocalDateTime thirtyDaysAgo = LocalDateTime.now().minusDays(30);

        Map<String, Long> tradesByStatus = new LinkedHashMap<>();
        for (TradeStatus status : TradeStatus.values()) {
            tradesByStatus.put(status.name(), tradeRequestRepository.countByStatus(status));
        }

        return AnalyticsResponseDTO.builder()
                .totalUsers(userRepository.count())
                .activeUsers(userRepository.countByEnabledTrue())
                .blockedUsers(userRepository.countByEnabledFalse())
                .newUsersLast7Days(userRepository.countByCreatedAtAfter(sevenDaysAgo))
                .newUsersLast30Days(userRepository.countByCreatedAtAfter(thirtyDaysAgo))
                .totalSkills(skillRepository.count())
                .teachSkillsCount(skillRepository.countBySkillType(SkillType.TEACH))
                .learnSkillsCount(skillRepository.countBySkillType(SkillType.LEARN))
                .totalTrades(tradeRequestRepository.count())
                .tradesByStatus(tradesByStatus)
                .newTradesLast7Days(tradeRequestRepository.countByCreatedAtAfter(sevenDaysAgo))
                .totalReviews(ratingRepository.count())
                .platformAverageRating(ratingRepository.findPlatformAverageRating().orElse(null))
                .build();
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    private Pageable buildPageable(int page, int size, Sort sort) {
        int safePage = Math.max(page, 0);
        int safeSize = size <= 0 ? 20 : Math.min(size, MAX_PAGE_SIZE);
        return PageRequest.of(safePage, safeSize, sort);
    }
}
