package com.talenttrade.backend.dto.request;

import jakarta.validation.constraints.Size;
import lombok.Data;

/** Body for PUT /api/admin/users/{id}/block. Reason is optional but recommended. */
@Data
public class BlockUserRequest {

    @Size(max = 500, message = "Reason must not exceed 500 characters")
    private String reason;
}
