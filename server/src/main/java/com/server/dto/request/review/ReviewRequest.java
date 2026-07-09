package com.server.dto.request.review;

import lombok.Builder;

@Builder
public record ReviewRequest(
        String content,
        Double rating,
        String productId,
        String orderItemId
) {
}
