package com.server.dto.request.auction;

import jakarta.validation.constraints.NotBlank;

public record AuctionOrderPaymentRequest(
        @NotBlank String recipientName,
        @NotBlank String recipientEmail,
        @NotBlank String recipientPhone,
        @NotBlank String shippingProvince,
        @NotBlank String shippingDistrict,
        @NotBlank String shippingWard,
        String shippingDetailAddress
) {
}
