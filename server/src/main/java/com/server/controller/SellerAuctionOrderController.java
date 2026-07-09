package com.server.controller;

import com.server.dto.response.ApiResponse;
import com.server.dto.response.auction.AuctionOrderResponse;
import com.server.service.AuctionOrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/v1/seller/auction-orders")
@RequiredArgsConstructor
public class SellerAuctionOrderController {
    private final AuctionOrderService auctionOrderService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<AuctionOrderResponse>>> getSellerAuctionOrders(
            @PageableDefault(size = 20) Pageable pageable,
            Authentication authentication
    ) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).body(
                    ApiResponse.<Page<AuctionOrderResponse>>builder()
                            .success(false)
                            .code("401")
                            .message("Unauthorized")
                            .build()
            );
        }

        String sellerId = authentication.getName();
        Page<AuctionOrderResponse> data = auctionOrderService.getSellerOrders(sellerId, pageable);

        return ResponseEntity.ok(ApiResponse.<Page<AuctionOrderResponse>>builder()
                .success(true)
                .code("200")
                .message("Get seller auction orders successfully")
                .data(data)
                .build());
    }
}