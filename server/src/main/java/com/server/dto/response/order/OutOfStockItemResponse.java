package com.server.dto.response.order;

public record OutOfStockItemResponse(String productId, int requested, int available) {
}
