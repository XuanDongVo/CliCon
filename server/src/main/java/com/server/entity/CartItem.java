package com.server.entity;

import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CartItem {
    String productId;
    Integer quantity;

    public static CartItem fromField(String field, Integer quantity) {
        return new CartItem(field, quantity);
    }
}
