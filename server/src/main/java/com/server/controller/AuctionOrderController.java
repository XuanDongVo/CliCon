package com.server.controller;

import com.server.dto.response.ApiResponse;
import com.server.dto.request.auction.AuctionOrderPaymentRequest;
import com.server.dto.response.auction.AuctionOrderPaymentResponse;
import com.server.dto.response.auction.AuctionOrderResponse;
import com.server.service.AuctionOrderService;
import com.server.utils.VnpayUtils;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.server.dto.response.order.OrderPreviewResponse;

@RestController
@RequestMapping("/v1/auction-orders")
@RequiredArgsConstructor
public class AuctionOrderController {
    private final AuctionOrderService auctionOrderService;

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<Page<AuctionOrderResponse>>> getMyAuctionOrders(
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

        String userId = authentication.getName();
        Page<AuctionOrderResponse> data = auctionOrderService.getWinnerOrders(userId, pageable);

        return ResponseEntity.ok(ApiResponse.<Page<AuctionOrderResponse>>builder()
                .success(true)
                .code("200")
                .message("Get auction payment orders successfully")
                .data(data)
                .build());
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<ApiResponse<AuctionOrderResponse>> getMyAuctionOrderById(
            @PathVariable String orderId,
            Authentication authentication
    ) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).body(
                    ApiResponse.<AuctionOrderResponse>builder()
                            .success(false)
                            .code("401")
                            .message("Unauthorized")
                            .build()
            );
        }

        try {
            String userId = authentication.getName();
            AuctionOrderResponse data = auctionOrderService.getWinnerOrderById(orderId, userId);
            return ResponseEntity.ok(ApiResponse.<AuctionOrderResponse>builder()
                    .success(true)
                    .code("200")
                    .message("Get auction order successfully")
                    .data(data)
                    .build());
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(
                    ApiResponse.<AuctionOrderResponse>builder()
                            .success(false)
                            .code("400")
                            .message(ex.getMessage())
                            .build()
            );
        }
    }

    @PostMapping("/{orderId}/pay")
    public ResponseEntity<ApiResponse<AuctionOrderPaymentResponse>> payAuctionOrder(
            @PathVariable String orderId,
            Authentication authentication,
            HttpServletRequest request,
            @RequestBody AuctionOrderPaymentRequest paymentRequest
    ) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).body(
                    ApiResponse.<AuctionOrderPaymentResponse>builder()
                            .success(false)
                            .code("401")
                            .message("Unauthorized")
                            .build()
            );
        }

        try {
            String userId = authentication.getName();
            String clientIp = VnpayUtils.getClientIp(request);
            AuctionOrderPaymentResponse data = auctionOrderService.createPaymentUrl(orderId, userId, clientIp, paymentRequest);

            return ResponseEntity.ok(ApiResponse.<AuctionOrderPaymentResponse>builder()
                    .success(true)
                    .code("200")
                    .message("Create auction payment url successfully")
                    .data(data)
                    .build());
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(
                    ApiResponse.<AuctionOrderPaymentResponse>builder()
                            .success(false)
                            .code("400")
                            .message(ex.getMessage())
                            .build()
            );
        }
    }

    @PostMapping("/{orderId}/preview")
    public ResponseEntity<ApiResponse<OrderPreviewResponse>> previewAuctionOrder(
            @PathVariable String orderId,
            Authentication authentication,
            @RequestBody AuctionOrderPaymentRequest paymentRequest
    ) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).body(
                    ApiResponse.<OrderPreviewResponse>builder()
                            .success(false)
                            .code("401")
                            .message("Unauthorized")
                            .build()
            );
        }

        try {
            String userId = authentication.getName();
            OrderPreviewResponse data = auctionOrderService.previewPayment(orderId, userId, paymentRequest);

            return ResponseEntity.ok(ApiResponse.<OrderPreviewResponse>builder()
                    .success(true)
                    .code("200")
                    .message("Preview auction order successfully")
                    .data(data)
                    .build());
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(
                    ApiResponse.<OrderPreviewResponse>builder()
                            .success(false)
                            .code("400")
                            .message(ex.getMessage())
                            .build()
            );
        }
    }
}