package com.talenttrade.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {

    /**
     * FIX: id was missing from AuthResponse.
     *
     * The frontend AuthContext stores the logged-in user as:
     *   { id: data.id, email: data.email, fullName: data.fullName, role: data.role }
     *
     * Without id, user.id was always undefined in the frontend.
     * TradeCard uses currentUserId to decide which buttons to show:
     *   - Receiver sees Accept/Reject
     *   - Sender sees Cancel
     *
     * Since currentUserId was always null, NEITHER button ever appeared.
     * Trades were being saved and delivered correctly — the receiver just
     * had no way to respond because the ownership check always failed.
     */
    private Long   id;

    private String token;
    private String tokenType;
    private String email;
    private String fullName;
    private String role;
}
