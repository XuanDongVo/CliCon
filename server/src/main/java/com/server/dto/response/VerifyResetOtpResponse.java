package com.server.dto.response;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class VerifyResetOtpResponse {

    // dùng để xác thực reset password, có thể dùng để reset password
    // cho tính năng quên mật khẩu, hoặc xác thực email cho tính năng đổi email
    private String resetToken;
    private long expiresInSeconds;
}