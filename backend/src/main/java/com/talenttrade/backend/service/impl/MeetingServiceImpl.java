package com.talenttrade.backend.service.impl;

import com.talenttrade.backend.dto.request.CreateMeetingRequest;
import com.talenttrade.backend.dto.request.RescheduleMeetingRequest;
import com.talenttrade.backend.dto.response.MeetingResponse;
import com.talenttrade.backend.exception.InvalidTradeException;
import com.talenttrade.backend.exception.ResourceNotFoundException;
import com.talenttrade.backend.exception.UnauthorizedAccessException;
import com.talenttrade.backend.model.entity.*;
import com.talenttrade.backend.repository.MeetingRepository;
import com.talenttrade.backend.repository.TradeRequestRepository;
import com.talenttrade.backend.security.UserPrincipal;
import com.talenttrade.backend.service.MeetingService;
import com.talenttrade.backend.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.Base64;
import java.util.List;
import java.util.Set;

@Slf4j
@Service
@RequiredArgsConstructor
public class MeetingServiceImpl implements MeetingService {

    private final MeetingRepository      meetingRepository;
    private final TradeRequestRepository tradeRequestRepository;
    private final NotificationService    notificationService;

    private static final Set<Integer> ALLOWED_DURATIONS = Set.of(30, 60, 90, 120);

    // Jitsi room names are the entire access control for a public room — anyone
    // who knows the URL can join. 128 bits of SecureRandom entropy (not
    // UUID.randomUUID(), which is fine cryptographically but reads as
    // guess-able "just an ID" to anyone glancing at the URL) makes the room
    // name unguessable in practice while staying URL-safe.
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final int ROOM_TOKEN_BYTES = 16;

    // ── Create ────────────────────────────────────────────────────────────────

    @Override
    @Transactional
    public MeetingResponse createMeeting(CreateMeetingRequest request, UserPrincipal currentUser) {
        Long userId = currentUser.getId();

        TradeRequest trade = tradeRequestRepository.findById(request.getTradeRequestId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Trade not found with id: " + request.getTradeRequestId()));

        if (trade.getStatus() != TradeStatus.ACCEPTED) {
            throw new InvalidTradeException(
                    "Meetings can only be scheduled for accepted trades. " +
                            "Current status: " + trade.getStatus());
        }

        boolean isSender   = trade.getSender().getId().equals(userId);
        boolean isReceiver = trade.getReceiver().getId().equals(userId);
        if (!isSender && !isReceiver) {
            throw new UnauthorizedAccessException("Only trade participants can schedule meetings.");
        }

        if (!ALLOWED_DURATIONS.contains(request.getDurationMinutes())) {
            throw new InvalidTradeException("Invalid duration. Allowed: 30, 60, 90, or 120 minutes.");
        }

        User host        = isSender ? trade.getSender()   : trade.getReceiver();
        User participant = isSender ? trade.getReceiver() : trade.getSender();
        LocalTime endTime = request.getStartTime().plusMinutes(request.getDurationMinutes());

        String topic = (request.getTopic() != null && !request.getTopic().isBlank())
                ? request.getTopic()
                : trade.getOfferedSkill().getName();

        Meeting meeting = Meeting.builder()
                .tradeRequest(trade)
                .host(host)
                .participant(participant)
                .title(request.getTitle())
                .description(request.getDescription())
                .meetingDate(request.getMeetingDate())
                .startTime(request.getStartTime())
                .endTime(endTime)
                .durationMinutes(request.getDurationMinutes())
                .topic(topic)
                .meetingLink(generateJitsiMeetingLink(trade.getId()))
                .meetingProvider(MeetingProvider.JITSI)
                .meetingCreatedAt(LocalDateTime.now())
                .status(MeetingStatus.SCHEDULED)
                .build();

        Meeting saved = meetingRepository.save(meeting);
        log.info("Meeting id={} created by user id={} for trade id={}", saved.getId(), userId, trade.getId());

        notificationService.createNotification(
                participant,
                "Meeting Scheduled",
                host.getFullName() + " scheduled \"" + request.getTitle() + "\" on "
                        + request.getMeetingDate() + " at " + request.getStartTime() + ".",
                NotificationType.TRADE_ACCEPTED
        );

        return MeetingResponse.fromEntity(saved);
    }

    // ── Upcoming ──────────────────────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public List<MeetingResponse> getUpcomingMeetings(UserPrincipal currentUser) {
        return meetingRepository
                .findUpcomingByUserId(currentUser.getId(), LocalDate.now())
                .stream().map(MeetingResponse::fromEntity).toList();
    }

    // ── History ───────────────────────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public List<MeetingResponse> getMeetingHistory(UserPrincipal currentUser) {
        return meetingRepository
                .findCompletedByUserId(currentUser.getId())
                .stream().map(MeetingResponse::fromEntity).toList();
    }

    // ── By Trade ──────────────────────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public List<MeetingResponse> getMeetingsByTradeId(Long tradeId, UserPrincipal currentUser) {
        TradeRequest trade = tradeRequestRepository.findById(tradeId)
                .orElseThrow(() -> new ResourceNotFoundException("Trade not found: " + tradeId));
        Long uid = currentUser.getId();
        if (!trade.getSender().getId().equals(uid) && !trade.getReceiver().getId().equals(uid)) {
            throw new UnauthorizedAccessException("You are not a participant of this trade.");
        }
        return meetingRepository.findByTradeRequestId(tradeId)
                .stream().map(MeetingResponse::fromEntity).toList();
    }

    // ── By ID ─────────────────────────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public MeetingResponse getMeetingById(Long meetingId, UserPrincipal currentUser) {
        return MeetingResponse.fromEntity(
                meetingRepository.findByIdAndUserId(meetingId, currentUser.getId())
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "Meeting not found or you do not have permission to view it."))
        );
    }

    // ── Reschedule ────────────────────────────────────────────────────────────

    @Override
    @Transactional
    public MeetingResponse rescheduleMeeting(Long meetingId, RescheduleMeetingRequest request,
                                             UserPrincipal currentUser) {
        Meeting meeting = meetingRepository.findByIdAndUserId(meetingId, currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Meeting not found or you are not a participant."));

        if (meeting.getStatus() == MeetingStatus.COMPLETED
                || meeting.getStatus() == MeetingStatus.CANCELLED) {
            throw new InvalidTradeException(
                    "Cannot reschedule a " + meeting.getStatus().name().toLowerCase() + " meeting.");
        }

        if (!ALLOWED_DURATIONS.contains(request.getDurationMinutes())) {
            throw new InvalidTradeException("Invalid duration. Allowed: 30, 60, 90, or 120 minutes.");
        }

        meeting.setMeetingDate(request.getMeetingDate());
        meeting.setStartTime(request.getStartTime());
        meeting.setEndTime(request.getStartTime().plusMinutes(request.getDurationMinutes()));
        meeting.setDurationMinutes(request.getDurationMinutes());
        meeting.setStatus(MeetingStatus.RESCHEDULED);
        meetingRepository.save(meeting);

        User otherUser = meeting.getHost().getId().equals(currentUser.getId())
                ? meeting.getParticipant() : meeting.getHost();
        String reason = (request.getReason() != null && !request.getReason().isBlank())
                ? " Reason: " + request.getReason() : "";

        notificationService.createNotification(
                otherUser,
                "Meeting Rescheduled",
                "\"" + meeting.getTitle() + "\" has been rescheduled to "
                        + request.getMeetingDate() + " at " + request.getStartTime() + "." + reason,
                NotificationType.TRADE_ACCEPTED
        );

        log.info("Meeting id={} rescheduled by user id={}", meetingId, currentUser.getId());
        return MeetingResponse.fromEntity(meeting);
    }

    // ── Cancel ────────────────────────────────────────────────────────────────

    @Override
    @Transactional
    public MeetingResponse cancelMeeting(Long meetingId, UserPrincipal currentUser) {
        Meeting meeting = meetingRepository.findByIdAndUserId(meetingId, currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Meeting not found or you are not a participant."));

        if (meeting.getStatus() == MeetingStatus.COMPLETED) {
            throw new InvalidTradeException("Cannot cancel a completed meeting.");
        }
        if (meeting.getStatus() == MeetingStatus.CANCELLED) {
            throw new InvalidTradeException("Meeting is already cancelled.");
        }

        meeting.setStatus(MeetingStatus.CANCELLED);
        meetingRepository.save(meeting);

        User otherUser = meeting.getHost().getId().equals(currentUser.getId())
                ? meeting.getParticipant() : meeting.getHost();

        notificationService.createNotification(
                otherUser,
                "Meeting Cancelled",
                "\"" + meeting.getTitle() + "\" scheduled for "
                        + meeting.getMeetingDate() + " has been cancelled.",
                NotificationType.TRADE_REJECTED
        );

        log.info("Meeting id={} cancelled by user id={}", meetingId, currentUser.getId());
        return MeetingResponse.fromEntity(meeting);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    /**
     * Builds a real, immediately-joinable Jitsi Meet room URL.
     *
     * meet.jit.si creates a room on demand the moment the first participant
     * opens it — there's no API call, account, or credential needed for this
     * to be a genuine working meeting (unlike the previous implementation,
     * which fabricated a meet.google.com-shaped URL that pointed nowhere).
     *
     * The room name embeds the trade id (for human traceability in logs/support)
     * plus a 128-bit SecureRandom token, base64url-encoded and stripped of
     * padding so it's a clean URL path segment. The token is what actually
     * secures the room — Jitsi's only access control for a public room is
     * "do you know the exact URL" — the trade id alone would be guessable.
     */
    private String generateJitsiMeetingLink(Long tradeId) {
        byte[] tokenBytes = new byte[ROOM_TOKEN_BYTES];
        SECURE_RANDOM.nextBytes(tokenBytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(tokenBytes);
        String roomName = "TalentTrade-" + tradeId + "-" + token;
        return "https://meet.jit.si/" + roomName;
    }
}
