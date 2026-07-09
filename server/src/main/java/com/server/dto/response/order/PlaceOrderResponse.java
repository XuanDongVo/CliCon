package com.server.dto.response.order;

import com.server.enums.OrderStatus;
import lombok.Builder;

@Builder
public record PlaceOrderResponse(
        String orderId,
        OrderStatus orderStatus,
        String paymentMethod,
        String paymentUrl
) {
}
