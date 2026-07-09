package com.server.dto.request.auction;

import jakarta.validation.constraints.Email;
import lombok.Getter;

@Getter
public class DailyNotificationRequest {
    @Email
    private String email;
}
