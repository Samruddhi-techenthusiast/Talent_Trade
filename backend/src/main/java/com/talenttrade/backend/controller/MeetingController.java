package com.talenttrade.backend.controller;

import com.talenttrade.backend.dto.request.CreateMeetingRequest;
import com.talenttrade.backend.dto.request.RescheduleMeetingRequest;
import com.talenttrade.backend.dto.response.MeetingResponse;
import com.talenttrade.backend.security.UserPrincipal;
import com.talenttrade.backend.service.MeetingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/meetings")
@RequiredArgsConstructor
public class MeetingController {

    private final MeetingService meetingService;

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<MeetingResponse> createMeeting(
            @Valid @RequestBody CreateMeetingRequest request,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        log.info("POST /api/meetings by user id={}", currentUser.getId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(meetingService.createMeeting(request, currentUser));
    }

    @GetMapping("/upcoming")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<MeetingResponse>> getUpcoming(
            @AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(meetingService.getUpcomingMeetings(currentUser));
    }

    @GetMapping("/history")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<MeetingResponse>> getHistory(
            @AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(meetingService.getMeetingHistory(currentUser));
    }

    @GetMapping("/trade/{tradeId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<MeetingResponse>> getByTrade(
            @PathVariable Long tradeId,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(meetingService.getMeetingsByTradeId(tradeId, currentUser));
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<MeetingResponse> getById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(meetingService.getMeetingById(id, currentUser));
    }

    @PutMapping("/{id}/reschedule")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<MeetingResponse> reschedule(
            @PathVariable Long id,
            @Valid @RequestBody RescheduleMeetingRequest request,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(meetingService.rescheduleMeeting(id, request, currentUser));
    }

    @PutMapping("/{id}/cancel")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<MeetingResponse> cancel(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(meetingService.cancelMeeting(id, currentUser));
    }
}
