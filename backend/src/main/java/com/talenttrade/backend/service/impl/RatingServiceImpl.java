package com.talenttrade.backend.service.impl;

import com.talenttrade.backend.dto.request.RatingRequest;
import com.talenttrade.backend.dto.response.AverageRatingResponse;
import com.talenttrade.backend.dto.response.RatingResponse;
import com.talenttrade.backend.exception.DuplicateRatingException;
import com.talenttrade.backend.exception.InvalidRatingException;
import com.talenttrade.backend.exception.ResourceNotFoundException;
import com.talenttrade.backend.model.entity.NotificationType;
import com.talenttrade.backend.model.entity.Rating;
import com.talenttrade.backend.model.entity.TradeRequest;
import com.talenttrade.backend.model.entity.TradeStatus;
import com.talenttrade.backend.model.entity.User;
import com.talenttrade.backend.repository.RatingRepository;
import com.talenttrade.backend.repository.TradeRequestRepository;
import com.talenttrade.backend.repository.UserRepository;
import com.talenttrade.backend.security.UserPrincipal;
import com.talenttrade.backend.service.NotificationService;
import com.talenttrade.backend.service.RatingService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class RatingServiceImpl implements RatingService {

    private final RatingRepository       ratingRepository;
    private final TradeRequestRepository tradeRequestRepository;
    private final UserRepository         userRepository;
    private final NotificationService    notificationService;

    // ── Give Rating ───────────────────────────────────────────────────────────

    @Override
    @Transactional
    public RatingResponse giveRating(RatingRequest request, UserPrincipal currentUser) {
        Long raterId = currentUser.getId();

        // 1. Load trade and verify it is COMPLETED
        TradeRequest trade = tradeRequestRepository.findById(request.getTradeId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Trade not found with id: " + request.getTradeId()));

        if (trade.getStatus() != TradeStatus.COMPLETED) {
            throw new InvalidRatingException(
                    "Ratings can only be submitted for completed trades. " +
                            "Current status: " + trade.getStatus());
        }

        // 2. Verify caller is a participant
        boolean isSender   = trade.getSender().getId().equals(raterId);
        boolean isReceiver = trade.getReceiver().getId().equals(raterId);

        if (!isSender && !isReceiver) {
            throw new InvalidRatingException(
                    "You are not a participant in this trade.");
        }

        // 3. Prevent rating yourself
        if (request.getRatedUserId().equals(raterId)) {
            throw new InvalidRatingException("You cannot rate yourself.");
        }

        // 4. Verify rated user is the OTHER participant
        Long expectedRatedUserId = isSender
                ? trade.getReceiver().getId()
                : trade.getSender().getId();

        if (!request.getRatedUserId().equals(expectedRatedUserId)) {
            throw new InvalidRatingException(
                    "You can only rate the other participant of this trade.");
        }

        // 5. Prevent duplicate ratings — app-level check before hitting DB constraint
        if (ratingRepository.existsByTradeIdAndRaterUserId(request.getTradeId(), raterId)) {
            throw new DuplicateRatingException(
                    "You have already submitted a rating for this trade.");
        }

        // 6. Load users
        User rater = userRepository.findById(raterId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Authenticated user not found: " + raterId));
        User ratedUser = userRepository.findById(request.getRatedUserId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User not found with id: " + request.getRatedUserId()));

        // 7. Build and persist rating with all dimension fields
        Rating rating = Rating.builder()
                .raterUser(rater)
                .ratedUser(ratedUser)
                .trade(trade)
                .stars(request.getStars())
                .comment(request.getComment())
                .communication(request.getCommunication())   // NEW
                .knowledge(request.getKnowledge())           // NEW
                .wouldRecommend(request.getWouldRecommend()) // NEW
                .build();

        Rating saved = ratingRepository.save(rating);
        log.info("Rating id={} by user id={} for user id={} on trade id={}",
                saved.getId(), raterId, ratedUser.getId(), trade.getId());

        // 8. Send meaningful notification to rated user
        notificationService.createNotification(
                ratedUser,
                "New Rating Received",
                buildNotificationMessage(rater, saved),
                NotificationType.RATING_RECEIVED
        );

        return RatingResponse.fromEntity(saved);
    }

    // ── Get ratings for a user ────────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public List<RatingResponse> getUserRatings(Long userId) {
        userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User not found with id: " + userId));
        return ratingRepository.findByRatedUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(RatingResponse::fromEntity)
                .toList();
    }

    // ── Get average rating ────────────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public AverageRatingResponse getAverageRating(Long userId) {
        userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User not found with id: " + userId));
        Double average = ratingRepository.findAverageRatingByUserId(userId).orElse(null);
        long   count   = ratingRepository.countByRatedUserId(userId);
        return AverageRatingResponse.builder()
                .userId(userId)
                .averageRating(average)
                .totalRatings(count)
                .build();
    }

    // ── Has user rated this trade ─────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public boolean hasUserRatedTrade(Long tradeId, UserPrincipal currentUser) {
        return ratingRepository.existsByTradeIdAndRaterUserId(tradeId, currentUser.getId());
    }

    // ── Private helpers ───────────────────────────────────────────────────────

    /**
     * Builds a human-readable notification message surfacing the key
     * dimension ratings so the recipient gets immediate feedback.
     *
     * Examples:
     *   "Rahul gave you 5 stars — Excellent communication and knowledge!"
     *   "Rahul gave you 4 stars. Would recommend you to others."
     *   "Rahul gave you 3 stars."
     */
    private String buildNotificationMessage(User rater, Rating rating) {
        StringBuilder sb = new StringBuilder();
        sb.append(rater.getFullName())
                .append(" gave you ")
                .append(rating.getStars())
                .append(rating.getStars() == 1 ? " star" : " stars");

        boolean hasCommunication = rating.getCommunication() != null;
        boolean hasKnowledge     = rating.getKnowledge() != null;

        if (hasCommunication && hasKnowledge) {
            int avg = (rating.getCommunication() + rating.getKnowledge()) / 2;
            if (avg >= 4) {
                sb.append(" — Excellent communication and knowledge!");
            } else if (avg == 3) {
                sb.append(" — Good communication and knowledge.");
            } else {
                sb.append(".");
            }
        } else if (Boolean.TRUE.equals(rating.getWouldRecommend())) {
            sb.append(". Would recommend you to others.");
        } else {
            sb.append(".");
        }

        return sb.toString();
    }
}
