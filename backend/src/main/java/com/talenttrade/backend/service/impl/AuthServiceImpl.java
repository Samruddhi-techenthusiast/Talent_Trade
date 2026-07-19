package com.talenttrade.backend.service.impl;

import com.talenttrade.backend.dto.request.ForgotPasswordRequest;
import com.talenttrade.backend.dto.request.LoginRequest;
import com.talenttrade.backend.dto.request.RegisterRequest;
import com.talenttrade.backend.dto.request.ResetPasswordRequest;
import com.talenttrade.backend.dto.request.VerifyEmailRequest;
import com.talenttrade.backend.dto.response.AuthResponse;
import com.talenttrade.backend.dto.response.MessageResponse;
import com.talenttrade.backend.exception.InvalidCredentialsException;
import com.talenttrade.backend.exception.UserAlreadyExistsException;
import com.talenttrade.backend.model.entity.Role;
import com.talenttrade.backend.model.entity.User;
import com.talenttrade.backend.repository.UserRepository;
import com.talenttrade.backend.security.JwtTokenProvider;
import com.talenttrade.backend.service.AuthService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository         userRepository;
    private final PasswordEncoder        passwordEncoder;
    private final AuthenticationManager  authenticationManager;
    private final JwtTokenProvider       jwtTokenProvider;

    // ── Register ──────────────────────────────────────────────────────────────

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new UserAlreadyExistsException(
                    "An account with email '" + request.getEmail() + "' already exists.");
        }

        User user = User.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.ROLE_USER)
                .enabled(true)
                .emailVerified(true) // auto-verify until email feature is fully wired
                .build();

        userRepository.save(user);
        log.info("Registered new user with email: {}", user.getEmail());

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);
        String token = jwtTokenProvider.generateToken(authentication);

        return buildResponse(user, token);
    }

    // ── Login ─────────────────────────────────────────────────────────────────

    @Override
    public AuthResponse login(LoginRequest request) {
        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
            );
        } catch (BadCredentialsException ex) {
            throw new InvalidCredentialsException("Invalid email or password.");
        }

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String token = jwtTokenProvider.generateToken(authentication);

        User user = userRepository.findByEmail(request.getEmail()).orElseThrow();
        log.info("User logged in: {}", user.getEmail());

        return buildResponse(user, token);
    }

    // ── Email Verification (stub — wired in Feature 3 upgrade) ────────────────

    @Override
    public MessageResponse verifyEmail(VerifyEmailRequest request) {
        // Full implementation added when EmailVerificationToken entity and
        // EmailVerificationTokenRepository are present (Feature 3 upgrade).
        return MessageResponse.of("Email verification is not yet configured on this server.");
    }

    @Override
    public MessageResponse resendVerification(ForgotPasswordRequest request) {
        return MessageResponse.of(
                "If an account exists for this email, a new verification link has been sent.");
    }

    // ── Forgot Password / OTP Reset (stub — wired in Feature 4/5 upgrade) ─────

    @Override
    public MessageResponse forgotPassword(ForgotPasswordRequest request) {
        // Full implementation added when PasswordResetOtp entity and
        // PasswordResetOtpRepository are present (Feature 4/5 upgrade).
        return MessageResponse.of(
                "If an account exists for this email, a password reset code has been sent.");
    }

    @Override
    public MessageResponse resetPassword(ResetPasswordRequest request) {
        return MessageResponse.of("Password reset is not yet configured on this server.");
    }

    // ── Private helpers ───────────────────────────────────────────────────────

    private AuthResponse buildResponse(User user, String token) {
        return AuthResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole().name())
                .build();
    }
}
