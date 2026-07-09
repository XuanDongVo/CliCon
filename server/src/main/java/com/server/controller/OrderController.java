package com.server.controller;

import com.server.dto.request.order.PlaceOrderRequest;
import com.server.dto.response.ApiResponse;
import com.server.dto.response.order.OrderHistoryResponse;
import com.server.dto.response.order.OrderPreviewResponse;
import com.server.dto.response.order.PlaceOrderResponse;
import com.server.entity.User;
import com.server.exception.AppException;
import com.server.exception.BusinessException;
import com.server.exception.ErrorCode;
import com.server.repository.UserRepository;
import com.server.service.OrderService;
import com.server.utils.VnpayUtils;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("v1/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;
    private final UserRepository userRepository;

    @PostMapping
    public ResponseEntity<ApiResponse<PlaceOrderResponse>> placeOrder(
            @Valid @RequestBody PlaceOrderRequest request,
            HttpServletRequest servletRequest
    ) {
        try {
            String clientIp = VnpayUtils.getClientIp(servletRequest);
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String userId = authentication.getName();

            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
            String name = user.getUsername();
            String phone = user.getPhone();

            PlaceOrderResponse data = orderService.placeOrder(name, phone, request, clientIp);
            return ResponseEntity.ok(ApiResponse.<PlaceOrderResponse>builder()
                    .success(true)
                    .code("200")
                    .message("Order placed successfully")
                    .data(data)
                    .build());
        } catch (BusinessException ex) {
            return failure(ex);
        }
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<Page<OrderHistoryResponse>>> getMyOrders(
            @PageableDefault(size = 10) Pageable pageable,
            Authentication authentication
    ) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).body(
                    ApiResponse.<Page<OrderHistoryResponse>>builder()
                            .success(false)
                            .code("401")
                            .message("Unauthorized")
                            .build()
            );
        }

        String userId = authentication.getName();
        Page<OrderHistoryResponse> data = orderService.getMyOrders(userId, pageable);

        return ResponseEntity.ok(ApiResponse.<Page<OrderHistoryResponse>>builder()
                .success(true)
                .code("200")
                .message("Get orders successfully")
                .data(data)
                .build());
    }

    @PostMapping("/preview")
    public ResponseEntity<ApiResponse<OrderPreviewResponse>> previewOrder(
            @Valid @RequestBody PlaceOrderRequest request
    ) {
        try {
            OrderPreviewResponse data = orderService.previewOrder(request);
            return ResponseEntity.ok(ApiResponse.<OrderPreviewResponse>builder()
                    .success(true)
                    .code("200")
                    .message("Preview order successfully")
                    .data(data)
                    .build());
        } catch (BusinessException ex) {
            return failure(ex);
        }
    }

    @GetMapping("/total-order")
    public  ResponseEntity<ApiResponse<Integer>> totalOrderOfUser(){
        int total = orderService.totalOrderOfUser();
        return ResponseEntity.ok(ApiResponse.<Integer>builder()
                .success(true)
                .code("200")
                .message("Total orders of user successfully")
                .data(total)
                .build());
    }

    private <T> ResponseEntity<ApiResponse<T>> failure(BusinessException ex) {
        return ResponseEntity
                .status(ex.getStatus())
                .body(ApiResponse.<T>builder()
                        .success(false)
                        .code(ex.getCode())
                        .message(ex.getMessage())
                        .data((T) ex.getData())
                        .build());
    }
}
