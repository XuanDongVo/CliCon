package com.server.controller;

import com.server.dto.request.auth.LoginRequest;
import com.server.dto.request.auth.SignUpRequest;
import com.server.dto.request.auth.GoogleLoginRequest;
import com.server.dto.response.ApiResponse;
import com.server.dto.response.LoginResponse;
import com.server.entity.User;
import com.server.exception.AppException;
import com.server.exception.ErrorCode;
import com.server.service.AuthService;
import com.server.dto.request.auth.ForgotPasswordRequest;
import com.server.dto.request.auth.ResetPasswordRequest;
import com.server.dto.request.auth.VerifyResetOtpRequest;
import com.server.dto.response.VerifyResetOtpResponse;
import com.server.service.ForgotPasswordService;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.web.multipart.MultipartFile;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;

@RestController
@RequestMapping("/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final ForgotPasswordService forgotPasswordService;

    @GetMapping("/check-username")
    public ResponseEntity<ApiResponse<Void>> checkUsername(
            @RequestParam String username
    ) {
        boolean available = authService.isUsernameAvailable(username);

        if (!available) {
            return ResponseEntity.ok(
                    ApiResponse.<Void>builder()
                            .success(false)
                            .code("USERNAME_ALREADY_EXISTS")
                            .message("Username already exists")
                            .build()
            );
        }

        return ResponseEntity.ok(
                ApiResponse.<Void>builder()
                        .success(true)
                        .code("USERNAME_AVAILABLE")
                        .message("Username is available")
                        .build()
        );
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<Void>> register(
            @RequestBody SignUpRequest request
    ) {
        authService.register(request);

        return ResponseEntity.ok(
                ApiResponse.<Void>builder()
                        .success(true)
                        .code("REGISTER_SUCCESS")
                        .message("Register successfully")
                        .build()
        );
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(
            @RequestBody LoginRequest request
    ) {
        LoginResponse loginResponse = authService.login(request);

        ResponseCookie accessCookie = ResponseCookie.from(
                        "accessToken",
                        loginResponse.getAccessToken()
                )
                .httpOnly(true)
                .secure(false)
                .path("/")
                .maxAge(15 * 60)
                .sameSite("Lax")
                .build();

        ResponseCookie refreshCookie = ResponseCookie.from(
                        "refreshToken",
                        loginResponse.getRefreshToken()
                )
                .httpOnly(true)
                .secure(false)
                .path("/v1/auth/refresh")
                .maxAge(30 * 24 * 60 * 60)
                .sameSite("Lax")
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, refreshCookie.toString())
                .header(HttpHeaders.SET_COOKIE, accessCookie.toString())
                .body(
                        ApiResponse.<LoginResponse>builder()
                                .success(true)
                                .code("LOGIN_SUCCESS")
                                .message("Login successfully")
                                .data(
                                        LoginResponse.builder()
                                                .userId(loginResponse.getUserId())
                                                .accessToken(loginResponse.getAccessToken())
                                                .roles(loginResponse.getRoles())
                                                .build()
                                )
                                .build()
                );
    }

    @PostMapping("/google")
    public ResponseEntity<ApiResponse<LoginResponse>> loginWithGoogle(
            @RequestBody GoogleLoginRequest request
    ) {
        LoginResponse loginResponse = authService.loginWithGoogle(request);

        ResponseCookie accessCookie = ResponseCookie.from(
                        "accessToken",
                        loginResponse.getAccessToken()
                )
                .httpOnly(true)
                .secure(false)
                .path("/")
                .maxAge(15 * 60)
                .sameSite("Lax")
                .build();

        ResponseCookie refreshCookie = ResponseCookie.from(
                        "refreshToken",
                        loginResponse.getRefreshToken()
                )
                .httpOnly(true)
                .secure(false)
                .path("/v1/auth/refresh")
                .maxAge(30 * 24 * 60 * 60)
                .sameSite("Lax")
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, refreshCookie.toString())
                .header(HttpHeaders.SET_COOKIE, accessCookie.toString())
                .body(
                        ApiResponse.<LoginResponse>builder()
                                .success(true)
                                .code("GOOGLE_LOGIN_SUCCESS")
                                .message("Login with Google successfully")
                                .data(
                                        LoginResponse.builder()
                                                .userId(loginResponse.getUserId())
                                                .accessToken(loginResponse.getAccessToken())
                                                .roles(loginResponse.getRoles())
                                                .build()
                                )
                                .build()
                );
    }

    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<LoginResponse>> refreshToken(
            @CookieValue(name = "refreshToken", required = false) String refreshToken
    ) {
        if (refreshToken == null) {
            throw new AppException(ErrorCode.UNAUTHORIZED);
        }
        String newAccessToken = authService.refreshAccessToken(refreshToken);

        ResponseCookie accessCookie = ResponseCookie.from(
                        "accessToken",
                        newAccessToken
                )
                .httpOnly(true)
                .secure(false)
                .path("/")
                .maxAge(15 * 60)
                .sameSite("Lax")
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, accessCookie.toString())
                .body(ApiResponse.<LoginResponse>builder()
                                .success(true)
                                .code("REFRESH_SUCCESS")
                                .message("Token refreshed")
                                .data(
                                        LoginResponse.builder()
//                                        .accessToken(newAccessToken)
                                                .build()
                                )
                                .build()
                );
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @CookieValue(value = "refreshToken", required = false) String refreshToken,
            HttpServletResponse response
    ) {
        String accessToken = null;

        if (authorization != null && authorization.startsWith("Bearer ")) {
            accessToken = authorization.substring(7);
        }

        authService.logout(accessToken, refreshToken, response);

        return ResponseEntity.ok(
                ApiResponse.<Void>builder()
                        .success(true)
                        .message("Logout successfully")
                        .build()
        );
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<User>> checkMe(@AuthenticationPrincipal Jwt jwt) {

        if (jwt == null) {
            throw new AppException(ErrorCode.UNAUTHORIZED);
        }

        String userId = jwt.getSubject();
        authService.checkMe(userId);

        return ResponseEntity.ok(
                ApiResponse.<User>builder()
                        .success(true)
                        .message("Check me")
                        .data(null)
                        .build()
        );
    }

    @PostMapping(
            value = "/register/seller",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<ApiResponse<Void>> registerSeller(
            @RequestPart("name") String name,
            @RequestPart("email") String email,
            @RequestPart("password") String password,
            @RequestPart("businessLicense") MultipartFile businessLicense
    ) throws IOException {
        authService.registerSellerPending(name, email, password, businessLicense);

        return ResponseEntity.ok(
                ApiResponse.<Void>builder()
                        .success(true)
                        .code("SELLER_REGISTER_PENDING")
                        .message("Yêu cầu đăng ký người bán đã được gửi. Vui lòng chờ admin phê duyệt.")
                        .build()
        );
    }

    @PostMapping("/forgot-password/send-otp")
    public ResponseEntity<ApiResponse<Void>> sendForgotPasswordOtp(
            @Valid @RequestBody ForgotPasswordRequest request
    ) {
        forgotPasswordService.sendOtp(request);

        return ResponseEntity.ok(
                ApiResponse.<Void>builder()
                        .success(true)
                        .code("FORGOT_PASSWORD_OTP_SENT")
                        .message("Nếu email tồn tại trong hệ thống, mã OTP đã được gửi về email.")
                        .build()
        );
    }

    @PostMapping("/forgot-password/verify-otp")
    public ResponseEntity<ApiResponse<VerifyResetOtpResponse>> verifyForgotPasswordOtp(
            @Valid @RequestBody VerifyResetOtpRequest request
    ) {
        VerifyResetOtpResponse response = forgotPasswordService.verifyOtp(request);

        return ResponseEntity.ok(
                ApiResponse.<VerifyResetOtpResponse>builder()
                        .success(true)
                        .code("FORGOT_PASSWORD_OTP_VERIFIED")
                        .message("Xác thực OTP thành công")
                        .data(response)
                        .build()
        );
    }

    @PostMapping("/forgot-password/reset")
    public ResponseEntity<ApiResponse<Void>> resetForgotPassword(
            @Valid @RequestBody ResetPasswordRequest request
    ) {
        forgotPasswordService.resetPassword(request);

        return ResponseEntity.ok(
                ApiResponse.<Void>builder()
                        .success(true)
                        .code("PASSWORD_RESET_SUCCESS")
                        .message("Đổi mật khẩu thành công")
                        .build()
        );
    }
}