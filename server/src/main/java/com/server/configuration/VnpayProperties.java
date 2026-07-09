package com.server.configuration;

import lombok.Getter;
import lombok.Setter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Getter
@Setter
@Component

public class VnpayProperties {
    @Value("${vnp_PayUrl}")
    private String payUrl;

    @Value("${vnp_TmnCode}")
    private String tmnCode;

    @Value("${vnp_HashSecret}")
    private String hashSecret;

    @Value("${vnp_ReturnUrl}")
    private String returnUrl;
}
