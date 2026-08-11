package com.talenttrade.backend.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.talenttrade.backend.model.entity.Meeting;
import com.talenttrade.backend.model.entity.MeetingProvider;
import com.talenttrade.backend.model.entity.MeetingStatus;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class MeetingResponse {

    private Long          id;
    private Long          tradeRequestId;
    private String        offeredSkill;
    private String        requestedSkill;
    private Long          hostId;
    private String        hostName;
    private Long          participantId;
    private String        participantName;
    private String        title;
    private String        description;
    private LocalDate     meetingDate;
    private LocalTime     startTime;
    private LocalTime     endTime;
    private Integer       durationMinutes;
    private String        topic;
    private String            meetingLink;
    private MeetingProvider   meetingProvider;
    private LocalDateTime     meetingCreatedAt;
    private MeetingStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static MeetingResponse fromEntity(Meeting m) {
        return MeetingResponse.builder()
                .id(m.getId())
                .tradeRequestId(m.getTradeRequest().getId())
                .offeredSkill(m.getTradeRequest().getOfferedSkill().getName())
                .requestedSkill(m.getTradeRequest().getRequestedSkill().getName())
                .hostId(m.getHost().getId())
                .hostName(m.getHost().getFullName())
                .participantId(m.getParticipant().getId())
                .participantName(m.getParticipant().getFullName())
                .title(m.getTitle())
                .description(m.getDescription())
                .meetingDate(m.getMeetingDate())
                .startTime(m.getStartTime())
                .endTime(m.getEndTime())
                .durationMinutes(m.getDurationMinutes())
                .topic(m.getTopic())
                .meetingLink(m.getMeetingLink())
                .meetingProvider(m.getMeetingProvider())
                .meetingCreatedAt(m.getMeetingCreatedAt())
                .status(m.getStatus())
                .createdAt(m.getCreatedAt())
                .updatedAt(m.getUpdatedAt())
                .build();
    }
}
