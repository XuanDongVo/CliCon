package com.server.dto.response.auction;

public record AuctionOrderPaymentResponse(
        String orderId,
        String orderStatus,
        String paymentMethod,
        String paymentUrl
) {
}