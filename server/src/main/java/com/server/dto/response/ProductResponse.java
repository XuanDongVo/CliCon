package com.server.dto.response;

import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.experimental.FieldDefaults;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class ProductResponse {
    String id;
    String name;
    int rating;
    String size;
    String material;
    int quantity;
    double price;
    int totalSold;
    int viewCount;
    List<String> images;
    String category;
    String status;
    boolean wishlist;
}

