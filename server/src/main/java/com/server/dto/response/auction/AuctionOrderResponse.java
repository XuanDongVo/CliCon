package com.server.dto.response.auction;

import com.server.enums.AuctionOrderStatus;
import com.server.enums.AuctionPaymentStatus;

import java.time.Instant;
import java.time.LocalDateTime;

public record AuctionOrderResponse(
        String id,
        String auctionId,
        String bidProductId,
        String bidProductName,
        String bidProductImage,
        Double winningAmount,
        Double totalAmount,
        String paymentMethod,
        String recipientName,
        String recipientEmail,
        String recipientPhone,
        String shippingProvince,
        String shippingDistrict,
        String shippingWard,
        String shippingDetailAddress,
        AuctionPaymentStatus paymentStatus,
        AuctionOrderStatus orderStatus,
        LocalDateTime paymentDeadlineAt,
        LocalDateTime paidAt,
        LocalDateTime expiredAt,
        String winnerId,
        String winnerUsername,
        String sellerId,
        String sellerUsername,
        Instant createdAt,
        boolean canPay
) {
}