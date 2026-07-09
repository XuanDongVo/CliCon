package com.server.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class LoginResponse {
    private String accessToken;
    private String refreshToken;
    private String userId;
    private List<String> roles;
}
