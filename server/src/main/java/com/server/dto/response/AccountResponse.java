package com.server.dto.response;

import lombok.Builder;

@Builder
public record AccountResponse (
        String id,
        String name,
        String email,
        String role
) {
}
