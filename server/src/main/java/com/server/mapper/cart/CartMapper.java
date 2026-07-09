package com.server.mapper.cart;

import com.server.dto.response.cart.CartItemResponse;
import com.server.entity.Product;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface CartMapper {

    @Mapping(source = "id", target = "productId")
    @Mapping(target = "image", expression = "java(getFirstImage(product))")
    @Mapping(target = "quantity", ignore = true)
    CartItemResponse toCartItemResponse(Product product);

    default String getFirstImage(Product product) {
        if (product.getImages() == null || product.getImages().isEmpty()) {
            return null;
        }
        return product.getImages().get(0).getUrl();
    }
}
