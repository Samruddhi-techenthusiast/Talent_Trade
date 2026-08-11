package com.talenttrade.backend.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.talenttrade.backend.model.entity.Meeting;
import com.talenttrade.backend.model.entity.MeetingProvider;
import com.talenttrade.backend.model.entity.TradeRequest;
import com.talenttrade.backend.model.entity.TradeStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Response row for GET /api/match/matches — an established trade relationship
 * (any status, not just accepted) enriched with the fields the frontend needs
 * to render a meeting-join button and a rating indicator without a second
 * round trip per row.
 *
 * Deliberately mirrors TradeResponseDTO's shape (objective sender/receiver,
 * not perspective-rewritten) so the frontend can reuse the same
 * "who is the other participant" logic already used for trades
 * (see Trades.jsx / TradeCard — otherUser is derived by comparing
 * senderId/receiverId against the logged-in user's id).
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class MatchResponseDTO {

    /** The underlying trade request id. */
    private Long matchId;

    private Long senderId;
    private String senderName;
    private String senderProfileImageUrl;

    private Long receiverId;
    private String receiverName;
    private String receiverProfileImageUrl;

    private Long offeredSkillId;
    private String offeredSkill;

    private Long requestedSkillId;
    private String requestedSkill;

    private TradeStatus status;

    /** Null when no meeting has been scheduled for this trade yet. */
    private String meetingLink;

    /** Null when no meeting has been scheduled for this trade yet. */
    private MeetingProvider meetingProvider;

    /**
     * Whether the CURRENT user (the one who called the endpoint) has already
     * submitted a rating for this trade. Always false for trades that aren't
     * COMPLETED yet — you can't rate a trade that hasn't finished.
     */
    private boolean hasRated;

    private LocalDateTime createdAt;

    /**
     * Builds a match row from a trade, its most relevant meeting (nullable —
     * pass null when none exists), and whether the current caller has rated it.
     * Kept as a static factory (like TradeResponseDTO.fromEntity) so mapping
     * logic stays centralized and out of the service method body.
     */
    public static MatchResponseDTO fromEntities(TradeRequest trade, Meeting meeting, boolean hasRated) {
        return MatchResponseDTO.builder()
                .matchId(trade.getId())
                .senderId(trade.getSender().getId())
                .senderName(trade.getSender().getFullName())
                .senderProfileImageUrl(trade.getSender().getProfileImageUrl())
                .receiverId(trade.getReceiver().getId())
                .receiverName(trade.getReceiver().getFullName())
                .receiverProfileImageUrl(trade.getReceiver().getProfileImageUrl())
                .offeredSkillId(trade.getOfferedSkill().getId())
                .offeredSkill(trade.getOfferedSkill().getName())
                .requestedSkillId(trade.getRequestedSkill().getId())
                .requestedSkill(trade.getRequestedSkill().getName())
                .status(trade.getStatus())
                .meetingLink(meeting != null ? meeting.getMeetingLink() : null)
                .meetingProvider(meeting != null ? meeting.getMeetingProvider() : null)
                .hasRated(hasRated)
                .createdAt(trade.getCreatedAt())
                .build();
    }
}
