package com.server.dto.response.order;

import java.util.List;

public record OrderPreviewResponse(
        List<OrderPreviewItemResponse> items,
        double subtotal,
        double shipping,
        double tax,
        double total
) {
}
