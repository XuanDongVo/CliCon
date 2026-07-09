package com.server.mapper;

import com.server.dto.response.ProductResponse;
import com.server.entity.Image;
import com.server.entity.Product;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Set;

@Component
@RequiredArgsConstructor
public class ProductMapper {
    public ProductResponse toResponse(Product p) {
        return toResponse(p, Set.of());
    }

    public ProductResponse toResponse(Product p, Set<String> wishlistedProductIds) {
        if (p == null) {
            return null;
        }
        List<String> images = p.getImages() == null
                ? List.of()
                : p.getImages().stream().map(Image::getUrl).toList();

        return ProductResponse.builder()
                .id(p.getId())
                .name(p.getName())
                .rating(p.getRating())
                .size(p.getSize())
                .material(p.getMaterial())
                .quantity(p.getQuantity())
                .price(p.getPrice())
                .totalSold(p.getTotalSold())
                .viewCount(p.getViewCount())
                .images(images)
                .category(p.getCategory() != null ? p.getCategory().getName() : null)
                .status(String.valueOf(p.getStatus()))
                .wishlist(wishlistedProductIds != null && wishlistedProductIds.contains(p.getId()))
                .build();
    }


}
