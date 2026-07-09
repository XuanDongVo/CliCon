package com.server.service;

import com.server.dto.response.cart.CartItemResponse;
import com.server.entity.CartItem;
import com.server.entity.Product;
import com.server.exception.AppException;
import com.server.exception.ErrorCode;
import com.server.mapper.cart.CartMapper;
import com.server.repository.ProductRepository;
import com.server.utils.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CartService {

    private final ProductRepository productRepository;
    private final RedisTemplate<String, String> redisTemplate;
    private final CartMapper cartMapper;

    private static final String PREFIX = "cart:";
    private static final Duration TTL = Duration.ofDays(7);

    private String key(String userId) {
        return PREFIX + userId;
    }

    private Product requireProduct(String productId) {
        return productRepository.findById(productId)
                .orElseThrow(() -> new AppException(ErrorCode.PRODUCT_NOT_FOUND));
    }

    private int currentQuantity(String userId, String productId) {
        Object value = redisTemplate.opsForHash().get(key(userId), productId);

        if (value == null) {
            return 0;
        }

        return Integer.parseInt(value.toString());
    }

    private void validateQuantity(Product product, int requestedQuantity) {
        if (requestedQuantity <= 0) {
            throw new AppException(ErrorCode.CART_QUANTITY_INVALID);
        }

        if (requestedQuantity > product.getQuantity()) {
            throw new AppException(ErrorCode.CART_QUANTITY_EXCEEDS_STOCK);
        }
    }

    public void addItem(String productId, int quantity) {
        String userId = JwtUtils.getCurrentUserId()
                .orElseThrow(() -> new AppException(ErrorCode.UNAUTHORIZED));
        Product product = requireProduct(productId);
        int existingQuantity = currentQuantity(userId, productId);
        int nextQuantity = existingQuantity + quantity;

        validateQuantity(product, quantity);

        if (nextQuantity > product.getQuantity()) {
            throw new AppException(ErrorCode.CART_QUANTITY_EXCEEDS_STOCK);
        }

        redisTemplate.opsForHash()
                .increment(key(userId), String.valueOf(productId), quantity);

        redisTemplate.expire(key(userId), TTL);
    }

    public void updateItem(String productId, int quantity) {
        String userId = JwtUtils.getCurrentUserId()
                .orElseThrow(() -> new AppException(ErrorCode.UNAUTHORIZED));
        String field = String.valueOf(productId);
        Product product = requireProduct(productId);

        validateQuantity(product, quantity);

        redisTemplate.opsForHash()
                .put(key(userId), field, String.valueOf(quantity));

        redisTemplate.expire(key(userId), TTL);
    }

    public void removeItem(String productId) {
        String userId = JwtUtils.getCurrentUserId()
                .orElseThrow(() -> new AppException(ErrorCode.UNAUTHORIZED));

        redisTemplate.opsForHash()
                .delete(key(userId), String.valueOf(productId));
    }

    public void removeItems(List<String> productIds) {
        if (productIds == null || productIds.isEmpty()) {
            return;
        }

        String userId = JwtUtils.getCurrentUserId()
                .orElseThrow(() -> new AppException(ErrorCode.UNAUTHORIZED));
                removeItemsForUser(userId, productIds);
        }

        public void removeItemsForUser(String userId, List<String> productIds) {
                if (productIds == null || productIds.isEmpty()) {
                        return;
                }

                redisTemplate.opsForHash().delete(key(userId), productIds.toArray());
    }

    public void clearCart() {
        String userId = JwtUtils.getCurrentUserId()
                .orElseThrow(() -> new AppException(ErrorCode.UNAUTHORIZED));
        redisTemplate.delete(key(userId));
    }


    public List<CartItemResponse> getDetailCart() {

        String userId = JwtUtils.getCurrentUserId()
                .orElseThrow(() -> new AppException(ErrorCode.UNAUTHORIZED));

        Map<Object, Object> entries =
                redisTemplate.opsForHash().entries(key(userId));

        if (entries.isEmpty()) return List.of();

        List<CartItem> items = entries.entrySet().stream()
                .map(e -> CartItem.fromField(
                        (String) e.getKey(),
                        Integer.parseInt(e.getValue().toString())
                ))
                .toList();

        List<String> productIds = items.stream()
                .map(i -> String.valueOf(i.getProductId()))
                .toList();

        List<Product> products = productRepository.findByIdIn(productIds);

        Map<String, Product> productMap = products.stream()
                .collect(Collectors.toMap(
                        Product::getId,
                        p -> p
                ));

        return items.stream()
                .map(item -> {
                    Product product = productMap.get(String.valueOf(item.getProductId()));
                    if (product == null) return null;

                    CartItemResponse res = cartMapper.toCartItemResponse(product);
                    res.setQuantity(item.getQuantity());

                    return res;
                })
                .filter(Objects::nonNull)
                .toList();
    }

    public Integer totalCartItem() {
        String userId = JwtUtils.getCurrentUserId()
                .orElseThrow(() -> new AppException(ErrorCode.UNAUTHORIZED));

        Map<Object, Object> entries =
                redisTemplate.opsForHash().entries(key(userId));

        if (entries.isEmpty()) return 0;

        return entries.values().stream()
                .mapToInt(v -> Integer.parseInt(v.toString()))
                .sum();
    }
}