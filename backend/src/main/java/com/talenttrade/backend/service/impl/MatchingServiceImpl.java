package com.talenttrade.backend.service.impl;

import com.talenttrade.backend.dto.response.MatchResponseDTO;
import com.talenttrade.backend.dto.response.SkillOptionDTO;
import com.talenttrade.backend.dto.response.UserMatchResponseDTO;
import com.talenttrade.backend.model.entity.Meeting;
import com.talenttrade.backend.model.entity.MeetingStatus;
import com.talenttrade.backend.model.entity.Notification;
import com.talenttrade.backend.model.entity.NotificationType;
import com.talenttrade.backend.model.entity.Rating;
import com.talenttrade.backend.model.entity.Skill;
import com.talenttrade.backend.model.entity.SkillType;
import com.talenttrade.backend.model.entity.TradeRequest;
import com.talenttrade.backend.model.entity.User;
import com.talenttrade.backend.repository.MeetingRepository;
import com.talenttrade.backend.repository.NotificationRepository;
import com.talenttrade.backend.repository.RatingRepository;
import com.talenttrade.backend.repository.SkillRepository;
import com.talenttrade.backend.repository.TradeRequestRepository;
import com.talenttrade.backend.repository.UserRepository;
import com.talenttrade.backend.security.UserPrincipal;
import com.talenttrade.backend.service.MatchingService;
import com.talenttrade.backend.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class MatchingServiceImpl implements MatchingService {

    private final UserRepository         userRepository;
    private final SkillRepository        skillRepository;
    private final NotificationService    notificationService;
    private final NotificationRepository notificationRepository;
    private final TradeRequestRepository tradeRequestRepository;
    private final MeetingRepository      meetingRepository;
    private final RatingRepository       ratingRepository;

    // ── Scoring constants ────────────────────────────────────────────────────
    private static final int FIRST_TEACH_MATCH_SCORE = 50;
    private static final int FIRST_LEARN_MATCH_SCORE = 50;
    private static final int ADDITIONAL_MATCH_SCORE  = 10;
    private static final int SAME_LOCATION_BONUS     = 20;
    private static final int MAX_RECOMMENDATIONS     = 10;

    @Override
    @Transactional(readOnly = true)
    public List<UserMatchResponseDTO> getRecommendedUsers(UserPrincipal currentUser) {

        Long currentUserId = currentUser.getId();

        User me = userRepository.findById(currentUserId)
                .orElseThrow(() -> new IllegalStateException(
                        "Authenticated user not found in database. id=" + currentUserId));

        Set<String> myTeachSkills = toLowerNameSet(
                skillRepository.findByUserIdAndSkillType(currentUserId, SkillType.TEACH));
        Set<String> myLearnSkills = toLowerNameSet(
                skillRepository.findByUserIdAndSkillType(currentUserId, SkillType.LEARN));

        if (myTeachSkills.isEmpty() && myLearnSkills.isEmpty()) {
            log.info("User id={} has no skills configured — no recommendations possible", currentUserId);
            return List.of();
        }

        List<Skill> allOtherSkills = skillRepository.findAllSkillsExceptUser(currentUserId);

        Map<Long, List<Skill>> skillsByUser = allOtherSkills.stream()
                .collect(Collectors.groupingBy(s -> s.getUser().getId()));

        List<UserMatchResponseDTO> results = new ArrayList<>();

        for (Map.Entry<Long, List<Skill>> entry : skillsByUser.entrySet()) {
            List<Skill> candidateSkills = entry.getValue();
            User candidate = candidateSkills.get(0).getUser();

            UserMatchResponseDTO match = computeMatch(me, candidate, candidateSkills,
                    myTeachSkills, myLearnSkills);

            if (match.getMatchingScore() > 0) {
                results.add(match);
            }
        }

        results.sort(Comparator.comparingInt(UserMatchResponseDTO::getMatchingScore).reversed());

        List<UserMatchResponseDTO> top = results.size() > MAX_RECOMMENDATIONS
                ? results.subList(0, MAX_RECOMMENDATIONS)
                : results;

        log.info("Computed {} candidate matches for user id={}, returning top {}",
                results.size(), currentUserId, top.size());

        notifyNewMatches(me, top);
        return top;
    }

    // ── Core scoring logic ────────────────────────────────────────────────────

    private UserMatchResponseDTO computeMatch(User me, User candidate, List<Skill> candidateSkills,
                                              Set<String> myTeachSkills, Set<String> myLearnSkills) {

        // Skills the candidate TEACHES that I want to LEARN
        List<SkillOptionDTO> matchedTeachSkills = intersectPreservingCase(
                candidateSkills, SkillType.TEACH, myLearnSkills);

        // Skills the candidate wants to LEARN that I can TEACH
        List<SkillOptionDTO> matchedLearnSkills = intersectPreservingCase(
                candidateSkills, SkillType.LEARN, myTeachSkills);

        int score = scoreSide(matchedTeachSkills.size()) + scoreSide(matchedLearnSkills.size());

        if (isSameLocation(me, candidate)) {
            score += SAME_LOCATION_BONUS;
        }

        return UserMatchResponseDTO.builder()
                .userId(candidate.getId())
                .userName(candidate.getFullName())
                .matchingScore(score)
                .matchedTeachSkills(matchedTeachSkills)
                .matchedLearnSkills(matchedLearnSkills)
                // NEW: populate display fields from the candidate entity
                .location(candidate.getLocation())
                .profileImageUrl(candidate.getProfileImageUrl())
                .availability(candidate.getAvailability())
                .build();
    }

    private int scoreSide(int overlapCount) {
        if (overlapCount == 0) return 0;
        return FIRST_TEACH_MATCH_SCORE + ((overlapCount - 1) * ADDITIONAL_MATCH_SCORE);
    }

    private List<SkillOptionDTO> intersectPreservingCase(List<Skill> candidateSkills, SkillType type,
                                                         Set<String> targetSet) {
        return candidateSkills.stream()
                .filter(s -> s.getSkillType() == type)
                .filter(s -> targetSet.contains(s.getName().toLowerCase()))
                // A candidate can have more than one skill entry with the same
                // name (rare, but not prevented at the DB level) — dedupe by
                // lower-cased name so the badge list doesn't show repeats, while
                // still keeping the real skill id of the first match.
                .collect(Collectors.toMap(
                        s -> s.getName().toLowerCase(),
                        s -> SkillOptionDTO.builder().id(s.getId()).name(s.getName()).build(),
                        (first, duplicate) -> first,
                        java.util.LinkedHashMap::new))
                .values()
                .stream()
                .toList();
    }

    private Set<String> toLowerNameSet(List<Skill> skills) {
        return skills.stream()
                .map(s -> s.getName().toLowerCase())
                .collect(Collectors.toSet());
    }

    private boolean isSameLocation(User me, User candidate) {
        return me.getLocation() != null
                && candidate.getLocation() != null
                && me.getLocation().equalsIgnoreCase(candidate.getLocation());
    }

    private void notifyNewMatches(User me, List<UserMatchResponseDTO> topMatches) {
        final int NOTIFY_THRESHOLD = 100;
        LocalDateTime since = LocalDateTime.now().minusHours(24);

        List<Notification> recentMatchNotifications =
                notificationRepository.findByRecipientUserIdAndNotificationTypeAndCreatedAtAfter(
                        me.getId(), NotificationType.NEW_MATCH_FOUND, since);

        Set<String> recentlyNotifiedMessages = recentMatchNotifications.stream()
                .map(Notification::getMessage)
                .collect(Collectors.toSet());

        for (UserMatchResponseDTO match : topMatches) {
            if (match.getMatchingScore() < NOTIFY_THRESHOLD) continue;

            String message = match.getUserName()
                    + " is a strong skill-trade match for you (score: "
                    + match.getMatchingScore() + "). Check out their profile!";

            if (recentlyNotifiedMessages.contains(message)) continue;

            notificationService.createNotification(
                    me, "New Match Found", message, NotificationType.NEW_MATCH_FOUND);
        }
    }

    // ── My Matches (established trade relationships) ────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public List<MatchResponseDTO> getMyMatches(UserPrincipal currentUser) {
        Long userId = currentUser.getId();

        List<TradeRequest> trades = tradeRequestRepository.findBySenderIdOrReceiverId(userId);
        if (trades.isEmpty()) {
            return List.of();
        }

        List<Long> tradeIds = trades.stream().map(TradeRequest::getId).toList();

        // Batch-fetch meetings and ratings for all trades in two queries total,
        // instead of two queries PER trade (N+1).
        Map<Long, Meeting> latestMeetingByTradeId = meetingRepository.findByTradeRequestIdIn(tradeIds)
                .stream()
                .collect(Collectors.toMap(
                        m -> m.getTradeRequest().getId(),
                        m -> m,
                        // A trade can in principle have more than one Meeting row
                        // (createMeeting has no guard against being called twice).
                        // Prefer the one created most recently, and among ties
                        // prefer a non-cancelled one, so a stale cancelled meeting
                        // never shadows a fresh reschedule.
                        (a, b) -> {
                            if (a.getStatus() == MeetingStatus.CANCELLED
                                    && b.getStatus() != MeetingStatus.CANCELLED) return b;
                            if (b.getStatus() == MeetingStatus.CANCELLED
                                    && a.getStatus() != MeetingStatus.CANCELLED) return a;
                            return a.getMeetingCreatedAt().isAfter(b.getMeetingCreatedAt()) ? a : b;
                        },
                        HashMap::new
                ));

        Set<Long> tradeIdsRatedByMe = ratingRepository
                .findByTradeIdInAndRaterUserId(tradeIds, userId)
                .stream()
                .map(r -> r.getTrade().getId())
                .collect(Collectors.toSet());

        List<MatchResponseDTO> result = new ArrayList<>(trades.size());
        for (TradeRequest trade : trades) {
            Meeting meeting = latestMeetingByTradeId.get(trade.getId());
            boolean hasRated = tradeIdsRatedByMe.contains(trade.getId());
            result.add(MatchResponseDTO.fromEntities(trade, meeting, hasRated));
        }

        // findBySenderIdOrReceiverId already orders by createdAt DESC, and the
        // loop above preserves that order — result is already newest-first.
        return result;
    }
}
