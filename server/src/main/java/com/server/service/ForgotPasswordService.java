package com.server.service;

import com.server.dto.request.auth.ForgotPasswordRequest;
import com.server.dto.request.auth.ResetPasswordRequest;
import com.server.dto.request.auth.VerifyResetOtpRequest;
import com.server.dto.response.VerifyResetOtpResponse;
import com.server.entity.User;
import com.server.exception.AppException;
import com.server.exception.ErrorCode;
import com.server.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Duration;
import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ForgotPasswordService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final StringRedisTemplate redis;
    private final EmailService emailService;

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private static final int OTP_EXPIRED_MINUTES = 5;
    private static final int MAX_OTP_ATTEMPTS = 5;

    private static final Duration OTP_TTL = Duration.ofMinutes(OTP_EXPIRED_MINUTES);
    private static final Duration RESET_TOKEN_TTL = Duration.ofMinutes(10);

    private static final String OTP_PREFIX = "forgot-password:otp:";
    private static final String OTP_ATTEMPT_PREFIX = "forgot-password:attempt:";
    private static final String RESET_TOKEN_PREFIX = "forgot-password:reset-token:";
    private static final String RESET_EMAIL_PREFIX = "forgot-password:reset-email:";

    public void sendOtp(ForgotPasswordRequest request) {
        String email = normalizeEmail(request.getEmail());

        User user = userRepository.findByEmailIgnoreCase(email).orElse(null);


        //Không báo lỗi email không tồn tại để tránh lộ thông tin tài khoản.

        if (user == null) {
            throw new AppException(ErrorCode.USER_NOT_FOUND);
        }

        String otp = generateOtp();

        redis.opsForValue().set(
                otpKey(email),
                passwordEncoder.encode(otp),
                OTP_TTL
        );

        redis.delete(attemptKey(email));

        emailService.sendOtpEmail(user.getEmail(), otp, OTP_EXPIRED_MINUTES);
    }

    public VerifyResetOtpResponse verifyOtp(VerifyResetOtpRequest request) {
        String email = normalizeEmail(request.getEmail());
        String otp = request.getOtp() == null ? "" : request.getOtp().trim();

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new AppException(ErrorCode.VALIDATION_ERROR));

        String encodedOtp = redis.opsForValue().get(otpKey(email));

        if (encodedOtp == null) {
            throw new AppException(ErrorCode.VALIDATION_ERROR);
        }

        int attempts = getAttemptCount(email);

        if (attempts >= MAX_OTP_ATTEMPTS) {
            clearOtp(email);
            throw new AppException(ErrorCode.VALIDATION_ERROR);
        }

        if (!passwordEncoder.matches(otp, encodedOtp)) {
            increaseAttempt(email);
            throw new AppException(ErrorCode.VALIDATION_ERROR);
        }

        clearOtp(email);

        String oldToken = redis.opsForValue().get(resetEmailKey(email));
        if (oldToken != null && !oldToken.isBlank()) {
            redis.delete(resetTokenKey(oldToken));
        }

        String resetToken = UUID.randomUUID().toString();

        redis.opsForValue().set(
                resetTokenKey(resetToken),
                user.getEmail(),
                RESET_TOKEN_TTL
        );

        redis.opsForValue().set(
                resetEmailKey(email),
                resetToken,
                RESET_TOKEN_TTL
        );

        return VerifyResetOtpResponse.builder()
                .resetToken(resetToken)
                .expiresInSeconds(RESET_TOKEN_TTL.toSeconds())
                .build();
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        String resetToken = request.getResetToken() == null
                ? ""
                : request.getResetToken().trim();

        String newPassword = request.getNewPassword();
        String confirmPassword = request.getConfirmPassword();

        if (resetToken.isBlank()) {
            throw new AppException(ErrorCode.VALIDATION_ERROR);
        }

        if (newPassword == null || newPassword.length() < 6) {
            throw new AppException(ErrorCode.VALIDATION_ERROR);
        }

        if (!newPassword.equals(confirmPassword)) {
            throw new AppException(ErrorCode.VALIDATION_ERROR);
        }

        String email = redis.opsForValue().get(resetTokenKey(resetToken));

        if (email == null || email.isBlank()) {
            throw new AppException(ErrorCode.VALIDATION_ERROR);
        }

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        redis.delete(resetTokenKey(resetToken));
        redis.delete(resetEmailKey(normalizeEmail(email)));
    }

    private String generateOtp() {
        return String.format("%06d", SECURE_RANDOM.nextInt(1_000_000));
    }

    private int getAttemptCount(String email) {
        String raw = redis.opsForValue().get(attemptKey(email));
        if (raw == null || raw.isBlank()) {
            return 0;
        }

        try {
            return Integer.parseInt(raw);
        } catch (NumberFormatException ex) {
            return 0;
        }
    }

    private void increaseAttempt(String email) {
        Long attempts = redis.opsForValue().increment(attemptKey(email));

        if (attempts != null && attempts == 1L) {
            redis.expire(attemptKey(email), OTP_TTL);
        }

        if (attempts != null && attempts >= MAX_OTP_ATTEMPTS) {
            redis.delete(otpKey(email));
        }
    }

    private void clearOtp(String email) {
        redis.delete(otpKey(email));
        redis.delete(attemptKey(email));
    }

    private String normalizeEmail(String email) {
        if (email == null || email.isBlank()) {
            throw new AppException(ErrorCode.VALIDATION_ERROR);
        }

        return email.trim().toLowerCase(Locale.ROOT);
    }

    private String otpKey(String email) {
        return OTP_PREFIX + email;
    }

    private String attemptKey(String email) {
        return OTP_ATTEMPT_PREFIX + email;
    }

    private String resetTokenKey(String resetToken) {
        return RESET_TOKEN_PREFIX + resetToken;
    }

    private String resetEmailKey(String email) {
        return RESET_EMAIL_PREFIX + email;
    }
}