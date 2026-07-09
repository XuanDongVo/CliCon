package com.server.controller;

import com.server.dto.response.ApiResponse;
import com.server.dto.response.cart.CartItemResponse;
import com.server.service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/v1/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @PostMapping("/add")
    public ResponseEntity<ApiResponse<Void>> addItem(
            @RequestParam String productId,
            @RequestParam int quantity
    ) {
        cartService.addItem(productId, quantity);

        return ResponseEntity.ok(
                ApiResponse.<Void>builder()
                        .success(true)
                        .code("200")
                        .message("Add item success")
                        .data(null)
                        .build()
        );
    }

    @GetMapping("/total")
    public ResponseEntity<ApiResponse<Integer>> getTotalCartItem() {

        Integer total = cartService.totalCartItem();

        return ResponseEntity.ok(
                ApiResponse.<Integer>builder()
                        .success(true)
                        .code("200")
                        .message("Get total cart items successfully")
                        .data(total)
                        .build()
        );
    }

    @PutMapping("/update")
    public ResponseEntity<ApiResponse<Void>> updateItem(
            @RequestParam String productId,
            @RequestParam int quantity
    ) {
        cartService.updateItem(productId, quantity);

        return ResponseEntity.ok(
                ApiResponse.<Void>builder()
                        .success(true)
                        .code("200")
                        .message("Update item success")
                        .data(null)
                        .build()
        );
    }

    @DeleteMapping("/remove")
    public ResponseEntity<ApiResponse<Void>> removeItem(
            @RequestParam String productId
    ) {
        cartService.removeItem(productId);

        return ResponseEntity.ok(
                ApiResponse.<Void>builder()
                        .success(true)
                        .code("200")
                        .message("Remove item success")
                        .data(null)
                        .build()
        );
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<CartItemResponse>>> getCart() {

        List<CartItemResponse> data = cartService.getDetailCart();

        return ResponseEntity.ok(
                ApiResponse.<List<CartItemResponse>>builder()
                        .success(true)
                        .code("200")
                        .message("Get cart success")
                        .data(data)
                        .build()
        );
    }

    @DeleteMapping("/clear")
    public ResponseEntity<ApiResponse<Void>> clearCart() {
        cartService.clearCart();

        return ResponseEntity.ok(
                ApiResponse.<Void>builder()
                        .success(true)
                        .code("200")
                        .message("Clear cart success")
                        .data(null)
                        .build()
        );
    }
}
