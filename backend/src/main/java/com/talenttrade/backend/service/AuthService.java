package com.talenttrade.backend.service;

import com.talenttrade.backend.dto.request.ForgotPasswordRequest;
import com.talenttrade.backend.dto.request.LoginRequest;
import com.talenttrade.backend.dto.request.RegisterRequest;
import com.talenttrade.backend.dto.request.ResetPasswordRequest;
import com.talenttrade.backend.dto.request.VerifyEmailRequest;
import com.talenttrade.backend.dto.response.AuthResponse;
import com.talenttrade.backend.dto.response.MessageResponse;

public interface AuthService {

    AuthResponse register(RegisterRequest request);

    AuthResponse login(LoginRequest request);

    MessageResponse verifyEmail(VerifyEmailRequest request);

    MessageResponse resendVerification(ForgotPasswordRequest request);

    MessageResponse forgotPassword(ForgotPasswordRequest request);

    MessageResponse resetPassword(ResetPasswordRequest request);
}
