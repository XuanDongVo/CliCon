package com.server.controller;

import com.server.dto.request.auction.DailyNotificationRequest;
import com.server.dto.response.ApiResponse;
import com.server.entity.DailySubscribe;
import com.server.service.DailySubscribeService;
import com.server.utils.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.net.URLDecoder;

import org.springframework.beans.factory.annotation.Value;
import org.thymeleaf.context.Context;
import org.thymeleaf.spring6.SpringTemplateEngine;
import org.springframework.http.MediaType;
import java.util.Locale;
import java.util.Map;

@RestController
@RequestMapping("/v1/daily/subscribe")
@RequiredArgsConstructor
public class DailySubscribeController {

    private final DailySubscribeService dailySubscribeService;
    private final SpringTemplateEngine templateEngine;

        // Links for UI pages (Next.js). Backward-compatible with existing app.server.base-url.
        @Value("${app.web.base-url:${app.server.base-url:http://localhost:3000}}")
        private String webBaseUrl;

        // Links for API endpoints served by this Spring Boot app.
        @Value("${app.api.base-url:http://localhost:8080}")
        private String apiBaseUrl;

    @PostMapping
    public ResponseEntity<ApiResponse<Void>> subscribe(@RequestBody DailyNotificationRequest request) {

        String userId = JwtUtils.getCurrentUserId().orElse(null);

        dailySubscribeService.saveSubscribe(request.getEmail(), userId);

        return ResponseEntity.ok(
                ApiResponse.<Void>builder()
                        .success(true)
                        .code("SUBSCRIBE_SUCCESS")
                        .message("Subscribed successfully")
                        .build()
        );
    }

    @GetMapping("/unsubscribe")
    public ResponseEntity<String> unsubscribe(
            @RequestParam(required = false) String subId,
            @RequestParam String email) {

        String decodedEmail = URLDecoder.decode(email, StandardCharsets.UTF_8);

        boolean success = dailySubscribeService.unsubscribe(subId, decodedEmail);

        if (!success) {
            Context nf = new Context(Locale.getDefault(), Map.of(
                    "homeUrl", webBaseUrl + "/user/auction"
            ));
            String html = templateEngine.process("unsubscribe-notfound", nf);

            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .contentType(MediaType.TEXT_HTML)
                    .body(html);
        }

        DailySubscribe s = dailySubscribeService.findByIdOrEmail(subId, decodedEmail).get();

        String resubscribeUrl = apiBaseUrl + "/v1/daily/subscribe/resubscribe"
                + "?subId=" + s.getId()
                + "&email=" + URLEncoder.encode(s.getEmail(), StandardCharsets.UTF_8);

        Context ctx = new Context(Locale.getDefault(), Map.of(
                "resubscribeUrl", resubscribeUrl,
                "homeUrl", webBaseUrl + "/user/auction"
        ));

        String html = templateEngine.process("unsubscribe-success", ctx);

        return ResponseEntity.ok()
                .contentType(MediaType.TEXT_HTML)
                .body(html);
    }

    @GetMapping("/resubscribe")
    public ResponseEntity<String> resubscribe(
            @RequestParam(required = false) String subId,
            @RequestParam String email) {

        String decodedEmail = URLDecoder.decode(email, StandardCharsets.UTF_8);

        dailySubscribeService.resubscribe(subId, decodedEmail);

        Context ctx = new Context(Locale.getDefault(), Map.of(
                "homeUrl", webBaseUrl + "/user/auction"
        ));

        String html = templateEngine.process("resubscribe-success", ctx);

        return ResponseEntity.ok()
                .contentType(MediaType.TEXT_HTML)
                .body(html);
    }
}
