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

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class MeetingServiceImpl implements MeetingService {

    private final MeetingRepository      meetingRepository;
    private final TradeRequestRepository tradeRequestRepository;
    private final NotificationService    notificationService;

    private static final Set<Integer> ALLOWED_DURATIONS = Set.of(30, 60, 90, 120);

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
                .googleMeetLink(generateGoogleMeetLink())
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

    private String generateGoogleMeetLink() {
        String uuid = UUID.randomUUID().toString().replace("-", "");
        return "https://meet.google.com/"
                + uuid.substring(0, 3) + "-"
                + uuid.substring(3, 7) + "-"
                + uuid.substring(7, 10);
    }
}
