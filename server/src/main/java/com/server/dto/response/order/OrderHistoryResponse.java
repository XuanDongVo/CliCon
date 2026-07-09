package com.server.dto.response.order;

import com.server.enums.OrderStatus;

import java.util.List;

public record OrderHistoryResponse(
        String orderId,
        OrderStatus orderStatus,
        String paymentMethod,
        String paymentStatus,
        double subtotal,
        double shippingFee,
        double tax,
        double totalAmount,
        String createdAt,
        String updatedAt,
        List<OrderHistoryItemResponse> items
) {
}