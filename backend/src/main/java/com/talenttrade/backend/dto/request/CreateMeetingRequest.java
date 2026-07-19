package com.talenttrade.backend.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class CreateMeetingRequest {

    @NotNull(message = "Trade ID is required")
    private Long tradeRequestId;

    @NotBlank(message = "Meeting title is required")
    @Size(min = 3, max = 200, message = "Title must be between 3 and 200 characters")
    private String title;

    @Size(max = 1000, message = "Description cannot exceed 1000 characters")
    private String description;

    @NotNull(message = "Meeting date is required")
    private LocalDate meetingDate;

    @NotNull(message = "Start time is required")
    private LocalTime startTime;

    @NotNull(message = "Duration is required")
    @Min(value = 30,  message = "Minimum meeting duration is 30 minutes")
    @Max(value = 120, message = "Maximum meeting duration is 120 minutes")
    private Integer durationMinutes;

    @Size(max = 150, message = "Topic cannot exceed 150 characters")
    private String topic;
}
