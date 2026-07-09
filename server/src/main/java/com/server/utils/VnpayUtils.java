package com.server.utils;

import jakarta.servlet.http.HttpServletRequest;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

public class VnpayUtils {

    public static String hmacSHA512(String key, String data) {
        try {
            if (key == null || key.isBlank()) {
                throw new IllegalArgumentException("VNPAY hash secret is null or blank");
            }

            Mac hmac512 = Mac.getInstance("HmacSHA512");
            SecretKeySpec secretKey = new SecretKeySpec(
                    key.getBytes(StandardCharsets.UTF_8),
                    "HmacSHA512"
            );

            hmac512.init(secretKey);

            byte[] bytes = hmac512.doFinal(data.getBytes(StandardCharsets.UTF_8));

            StringBuilder hash = new StringBuilder();
            for (byte b : bytes) {
                hash.append(String.format("%02x", b));
            }

            return hash.toString();
        } catch (Exception e) {
            throw new RuntimeException("Cannot create VNPAY secure hash: " + e.getMessage(), e);
        }
    }

    public static String buildQueryString(Map<String, String> params) {
        return new TreeMap<>(params).entrySet()
                .stream()
                .filter(entry -> entry.getValue() != null && !entry.getValue().isBlank())
                .map(entry -> encode(entry.getKey()) + "=" + encode(entry.getValue()))
                .collect(Collectors.joining("&"));
    }

    public static boolean verifySignature(Map<String, String> params, String hashSecret) {
        String receivedHash = params.get("vnp_SecureHash");

        if (receivedHash == null || receivedHash.isBlank()) {
            return false;
        }

        Map<String, String> signParams = new TreeMap<>();

        for (Map.Entry<String, String> entry : params.entrySet()) {
            String key = entry.getKey();
            String value = entry.getValue();

            if (key == null || value == null) continue;
            if (!key.startsWith("vnp_")) continue;
            if ("vnp_SecureHash".equals(key) || "vnp_SecureHashType".equals(key)) continue;

            signParams.put(key, value);
        }

        String hashData = buildQueryString(signParams);
        String expectedHash = hmacSHA512(hashSecret, hashData);

        return expectedHash.equalsIgnoreCase(receivedHash);
    }

    public static String getClientIp(HttpServletRequest request) {

        String ipAddress = request.getHeader("X-FORWARDED-FOR");

        if (ipAddress != null && !ipAddress.isBlank()) {
            ipAddress = ipAddress.split(",")[0].trim();
        } else {
            ipAddress = request.getHeader("X-Real-IP");
        }

        if (ipAddress == null || ipAddress.isBlank()) {
            ipAddress = request.getRemoteAddr();
        }

        // convert IPv6 localhost -> IPv4 localhost
        if (
                "0:0:0:0:0:0:0:1".equals(ipAddress)
                        || "::1".equals(ipAddress)
        ) {
            ipAddress = "127.0.0.1";
        }

        return ipAddress;
    }

    private static String encode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }
}