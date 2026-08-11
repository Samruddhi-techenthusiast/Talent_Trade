package com.talenttrade.backend.service.impl;

import com.talenttrade.backend.dto.request.UpdateProfileRequest;
import com.talenttrade.backend.dto.response.ImageUploadResponse;
import com.talenttrade.backend.dto.response.UserProfileResponse;
import com.talenttrade.backend.dto.response.UserProfileResponse.SkillSummary;
import com.talenttrade.backend.exception.ResourceNotFoundException;
import com.talenttrade.backend.model.entity.Skill;
import com.talenttrade.backend.model.entity.SkillType;
import com.talenttrade.backend.model.entity.User;
import com.talenttrade.backend.repository.RatingRepository;
import com.talenttrade.backend.repository.SkillRepository;
import com.talenttrade.backend.repository.TradeRequestRepository;
import com.talenttrade.backend.repository.UserRepository;
import com.talenttrade.backend.security.UserPrincipal;
import com.talenttrade.backend.service.FileUploadService;
import com.talenttrade.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private static final String PROFILE_FOLDER = "profile-images";

    private final UserRepository          userRepository;
    private final SkillRepository         skillRepository;
    private final RatingRepository        ratingRepository;
    private final TradeRequestRepository  tradeRequestRepository;
    private final FileUploadService       fileUploadService;

    // ── Profile Image Upload ──────────────────────────────────────────────────

    @Override
    @Transactional
    public ImageUploadResponse uploadProfileImage(MultipartFile file, UserPrincipal currentUser) {
        User user = resolveCurrentUser();
        log.info("Profile image upload requested by user id={}", user.getId());

        if (StringUtils.hasText(user.getProfileImagePublicId())) {
            log.info("Deleting old profile image publicId={} for user id={}",
                    user.getProfileImagePublicId(), user.getId());
            fileUploadService.deleteImage(user.getProfileImagePublicId());
        }

        String[] result  = fileUploadService.uploadImage(file, PROFILE_FOLDER);
        String imageUrl  = result[0];
        String publicId  = result[1];

        user.setProfileImageUrl(imageUrl);
        user.setProfileImagePublicId(publicId);
        userRepository.save(user);

        log.info("Profile image updated: user id={} url={}", user.getId(), imageUrl);

        return ImageUploadResponse.builder()
                .imageUrl(imageUrl)
                .publicId(publicId)
                .message("Profile image updated successfully.")
                .build();
    }

    // ── Own Profile ───────────────────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public UserProfileResponse getCurrentUserProfile() {
        User user = resolveCurrentUser();
        log.debug("Fetching enriched profile for user id={}", user.getId());
        return buildEnrichedProfile(user);
    }

    // ── Update Profile ────────────────────────────────────────────────────────

    @Override
    @Transactional
    public UserProfileResponse updateProfile(UpdateProfileRequest request) {
        User user = resolveCurrentUser();
        log.info("Updating profile for user id={}", user.getId());
        applyUpdates(user, request);
        User saved = userRepository.save(user);
        log.info("Profile updated for user id={}", saved.getId());
        return buildEnrichedProfile(saved);
    }

    // ── Public Profile ────────────────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public UserProfileResponse getUserById(Long id) {
        log.debug("Fetching public profile for user id={}", id);
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        return buildEnrichedProfile(user);
    }

    // ── Profile enrichment ────────────────────────────────────────────────────

    /**
     * Builds a fully-enriched UserProfileResponse from a User entity.
     *
     * Executes 3 additional queries beyond the User load:
     *   1. SkillRepository.findByUserIdOrderByCreatedAtDesc  (skills list)
     *   2. RatingRepository.findAverageRatingByUserId         (AVG stars)
     *   3. TradeRequestRepository.countCompletedTradesByUserId (count)
     *
     * All 3 are simple indexed queries that return scalars or small lists.
     * There is no N+1 risk here — these are called once per profile view,
     * not once per item in a list.
     *
     * If any enrichment query fails we log a warning and substitute a safe
     * default rather than failing the entire profile load.
     */
    private UserProfileResponse buildEnrichedProfile(User user) {
        // 1. Skills — split into teach and learn lists
        List<Skill> allSkills = skillRepository
                .findByUserIdOrderByCreatedAtDesc(user.getId());

        List<SkillSummary> teachSkills = allSkills.stream()
                .filter(s -> s.getSkillType() == SkillType.TEACH)
                .sorted(Comparator.comparing(Skill::getName, String.CASE_INSENSITIVE_ORDER))
                .map(this::toSkillSummary)
                .toList();

        List<SkillSummary> learnSkills = allSkills.stream()
                .filter(s -> s.getSkillType() == SkillType.LEARN)
                .sorted(Comparator.comparing(Skill::getName, String.CASE_INSENSITIVE_ORDER))
                .map(this::toSkillSummary)
                .toList();

        // 2. Rating
        Double averageRating = null;
        long totalRatings = 0L;
        Map<Integer, Long> ratingBreakdown = Map.of();
        try {
            averageRating = ratingRepository
                    .findAverageRatingByUserId(user.getId())
                    .orElse(null);
            totalRatings = ratingRepository.countByRatedUserId(user.getId());

            // Object[0] is the star value (Integer per the entity field type),
            // Object[1] is the COUNT(r) (Long, per JPQL aggregate convention).
            ratingBreakdown = ratingRepository.countRatingsGroupedByStarsForUser(user.getId())
                    .stream()
                    .collect(Collectors.toMap(
                            row -> (Integer) row[0],
                            row -> (Long) row[1]));
        } catch (Exception e) {
            log.warn("Failed to load rating for user id={}: {}", user.getId(), e.getMessage());
        }

        // 3. Completed trades count
        long completedTradesCount = 0L;
        try {
            completedTradesCount = tradeRequestRepository
                    .countCompletedTradesByUserId(user.getId());
        } catch (Exception e) {
            log.warn("Failed to load trade count for user id={}: {}", user.getId(), e.getMessage());
        }

        // Build response from entity fields + enrichment data
        UserProfileResponse response = UserProfileResponse.fromEntity(user);
        response.setTeachSkills(teachSkills);
        response.setLearnSkills(learnSkills);
        response.setAverageRating(averageRating);
        response.setTotalRatings(totalRatings);
        response.setRatingBreakdown(ratingBreakdown);
        response.setCompletedTradesCount(completedTradesCount);
        return response;
    }

    private SkillSummary toSkillSummary(Skill skill) {
        return SkillSummary.builder()
                .id(skill.getId())
                .name(skill.getName())
                .level(skill.getLevel().name())
                .category(skill.getCategory())
                .experienceInYears(skill.getExperienceInYears())
                .imageUrl(skill.getImageUrl())
                .build();
    }

    // ── Apply updates ─────────────────────────────────────────────────────────

    /**
     * Partial-update pattern: only non-null fields from the request
     * overwrite the entity. Callers can send a subset of fields without
     * accidentally clearing unrelated ones.
     */
    private void applyUpdates(User user, UpdateProfileRequest request) {
        if (StringUtils.hasText(request.getFullName())) {
            user.setFullName(request.getFullName().trim());
        }
        if (request.getBio() != null) {
            user.setBio(request.getBio());
        }
        if (request.getLocation() != null) {
            user.setLocation(request.getLocation());
        }
        if (request.getProfileImageUrl() != null) {
            user.setProfileImageUrl(request.getProfileImageUrl());
        }
        if (request.getLinkedinUrl() != null) {
            user.setLinkedinUrl(request.getLinkedinUrl());
        }
        if (request.getGithubUrl() != null) {
            user.setGithubUrl(request.getGithubUrl());
        }
        if (request.getAvailability() != null) {
            user.setAvailability(request.getAvailability());
        }
        if (request.getPreferredMode() != null) {
            user.setPreferredMode(request.getPreferredMode());
        }
    }

    // ── Private helpers ───────────────────────────────────────────────────────

    private User resolveCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserPrincipal principal = (UserPrincipal) auth.getPrincipal();
        return userRepository.findByEmail(principal.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Authenticated user not found: " + principal.getEmail()));
    }
}
