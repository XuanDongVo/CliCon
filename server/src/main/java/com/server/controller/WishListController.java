package com.server.controller;

import com.server.dto.response.ApiResponse;
import com.server.dto.response.order.OrderHistoryItemResponse;
import com.server.service.WishListService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/wish-list")
public class WishListController {

    private final WishListService wishListService;

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<List<OrderHistoryItemResponse>>> getMyWishList(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                    ApiResponse.<List<OrderHistoryItemResponse>>builder()
                            .success(false)
                            .code("401")
                            .message("Unauthorized")
                            .build()
            );
        }

        String userId = authentication.getName();
        List<OrderHistoryItemResponse> data = wishListService.getMyWishList(userId);

        return ResponseEntity.ok(ApiResponse.<List<OrderHistoryItemResponse>>builder()
                .success(true)
                .code("200")
                .message("Get wishlist successfully")
                .data(data)
                .build());
    }

    @GetMapping("/total")
    public ResponseEntity<ApiResponse<Long>> totalWishList(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                    ApiResponse.<Long>builder()
                            .success(false)
                            .code("401")
                            .message("Unauthorized")
                            .build()
            );
        }

        long total = wishListService.getMyWishListCount(authentication.getName());

        return ResponseEntity.ok(ApiResponse.<Long>builder()
                .success(true)
                .code("200")
                .message("Get wishlist count successfully")
                .data(total)
                .build());
    }

    @PostMapping("/{productId}")
    public ResponseEntity<ApiResponse<Boolean>> toggleWishList(
            @PathVariable String productId,
            Authentication authentication
    ) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                    ApiResponse.<Boolean>builder()
                            .success(false)
                            .code("401")
                            .message("Unauthorized")
                            .build()
            );
        }

        boolean added = wishListService.toggleWishList(authentication.getName(), productId);

        return ResponseEntity.ok(ApiResponse.<Boolean>builder()
                .success(true)
                .code("200")
                .message(added ? "Added to wishlist" : "Removed from wishlist")
                .data(added)
                .build());
    }

    @DeleteMapping("/{productId}")
    public ResponseEntity<ApiResponse<Void>> removeFromWishList(
            @PathVariable String productId,
            Authentication authentication
    ) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                    ApiResponse.<Void>builder()
                            .success(false)
                            .code("401")
                            .message("Unauthorized")
                            .build()
            );
        }

        wishListService.removeFromWishList(authentication.getName(), productId);

        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .code("200")
                .message("Removed from wishlist successfully")
                .build());
    }
}
