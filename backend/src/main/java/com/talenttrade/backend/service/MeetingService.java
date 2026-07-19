package com.talenttrade.backend.service;

import com.talenttrade.backend.dto.request.CreateMeetingRequest;
import com.talenttrade.backend.dto.request.RescheduleMeetingRequest;
import com.talenttrade.backend.dto.response.MeetingResponse;
import com.talenttrade.backend.security.UserPrincipal;

import java.util.List;

public interface MeetingService {
    MeetingResponse createMeeting(CreateMeetingRequest request, UserPrincipal currentUser);
    List<MeetingResponse> getUpcomingMeetings(UserPrincipal currentUser);
    List<MeetingResponse> getMeetingHistory(UserPrincipal currentUser);
    List<MeetingResponse> getMeetingsByTradeId(Long tradeId, UserPrincipal currentUser);
    MeetingResponse getMeetingById(Long meetingId, UserPrincipal currentUser);
    MeetingResponse rescheduleMeeting(Long meetingId, RescheduleMeetingRequest request, UserPrincipal currentUser);
    MeetingResponse cancelMeeting(Long meetingId, UserPrincipal currentUser);
}
