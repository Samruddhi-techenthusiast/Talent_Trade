package com.talenttrade.backend.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class RescheduleMeetingRequest {

    @NotNull(message = "New meeting date is required")
    private LocalDate meetingDate;

    @NotNull(message = "New start time is required")
    private LocalTime startTime;

    @NotNull(message = "Duration is required")
    @Min(value = 30,  message = "Minimum meeting duration is 30 minutes")
    @Max(value = 120, message = "Maximum meeting duration is 120 minutes")
    private Integer durationMinutes;

    @Size(max = 500, message = "Reason cannot exceed 500 characters")
    private String reason;
}
