package com.server.service;

import com.server.dto.request.product.AddProductRequest;
import com.server.dto.response.HomepageProductsResponse;
import com.server.dto.response.ProductResponse;
import com.server.entity.Image;
import com.server.entity.Product;
import com.server.enums.ProductStatus;
import com.server.exception.AppException;
import com.server.exception.ErrorCode;
import com.server.mapper.ProductMapper;
import com.server.pagination.PagePagination;
import com.server.repository.CategoryRepository;
import com.server.repository.ProductRepository;
import com.server.repository.WishListRepository;
import com.server.specification.ProductSpecification;
import com.server.utils.JwtUtils;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.experimental.NonFinal;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.domain.Page;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.redis.core.RedisCallback;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.CollectionUtils;

import java.io.IOException;
import java.time.Duration;
import java.util.*;


@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class ProductService {
    static final String PRODUCT_VIEW_KEY_PREFIX = "product:view:";
    static final String PRODUCT_VIEWED_KEY_PREFIX = "viewed:";
    static final String PRODUCT_VIEW_DIRTY_SET_KEY = "product:view:dirty";

    ProductRepository repository;
    ProductMapper mapper;
    WishListRepository wishListRepository;
    RedisTemplate<String, String> redisTemplate;

    @NonFinal
    @Value("${PAGINATION_LIMIT}")
    private int limit;

    @Autowired
    CloudinaryService cloudinaryService;

    @Autowired
    CategoryRepository categoryRepository;

    public PagePagination<ProductResponse> getAllProducts(int pageNum) {
        int offset = pageNum > 1 ? pageNum - 1 : 0;

        Pageable pageable = PageRequest.of(offset, limit, Sort.by("createdAt").descending());
        Page<Product> products = repository.findAllByStatus(pageable, ProductStatus.ACTIVE);

        if (products.isEmpty()) {
            throw new AppException(ErrorCode.PRODUCT_NOT_FOUND);
        }
        Set<String> wishlistedProductIds = resolveWishlistedProductIds();
        List<ProductResponse> data = products.stream()
            .map(product -> mapper.toResponse(product, wishlistedProductIds))
                .toList();

        return PagePagination.of(products, data);
    }

    public ProductResponse getProductById(String productId) {
        return repository.findById(productId).
            map(product -> mapper.toResponse(product, resolveWishlistedProductIds()))
                .orElseThrow(() -> new AppException(ErrorCode.PRODUCT_NOT_FOUND));
    }

    public List<ProductResponse> getBestSellingProducts() {
        Set<String> wishlistedProductIds = resolveWishlistedProductIds();
        return repository.findTop10ByOrderByTotalSoldDesc()
                .stream()
            .map(product -> mapper.toResponse(product, wishlistedProductIds))
                .toList();
    }

    public List<ProductResponse> getNewestProducts() {
        Set<String> wishlistedProductIds = resolveWishlistedProductIds();
        return repository.findTop10ByOrderByCreatedAtDesc()
                .stream()
            .map(product -> mapper.toResponse(product, wishlistedProductIds))
                .toList();
    }

    public List<ProductResponse> getMostViewedProducts() {
        Set<String> wishlistedProductIds = resolveWishlistedProductIds();
        return repository.findTop10ByOrderByViewCountDesc()
                .stream()
            .map(product -> mapper.toResponse(product, wishlistedProductIds))
                .toList();
    }

    public HomepageProductsResponse getHomepageProducts() {
        return HomepageProductsResponse.builder()
                .bestSelling(getBestSellingProducts())
                .newest(getNewestProducts())
                .mostViewed(getMostViewedProducts())
                .build();
    }

    @Transactional
    public void trackProductView(String productId, String viewerKey) {
        if (viewerKey == null || viewerKey.isBlank()) {
            return;
        }

        if (!repository.existsById(productId)) {
            throw new AppException(ErrorCode.PRODUCT_NOT_FOUND);
        }

        String antiSpamKey = PRODUCT_VIEWED_KEY_PREFIX + viewerKey + ":" + productId;
        Boolean firstViewInWindow = redisTemplate.opsForValue()
                .setIfAbsent(antiSpamKey, "1", Duration.ofMinutes(10));

        if (!Boolean.TRUE.equals(firstViewInWindow)) {
            return;
        }

        redisTemplate.opsForValue().increment(PRODUCT_VIEW_KEY_PREFIX + productId, 1);
        redisTemplate.opsForSet().add(PRODUCT_VIEW_DIRTY_SET_KEY, productId);
    }

    @Transactional
    public void syncViewCountsFromRedis() {
        String syncBatchKey = PRODUCT_VIEW_DIRTY_SET_KEY + ":sync:" + System.currentTimeMillis();

        Boolean hasDirtySet = redisTemplate.hasKey(PRODUCT_VIEW_DIRTY_SET_KEY);
        if (!Boolean.TRUE.equals(hasDirtySet)) {
            return;
        }

        try {
            redisTemplate.rename(PRODUCT_VIEW_DIRTY_SET_KEY, syncBatchKey);
        } catch (Exception ignored) {
            return;
        }

        try {
            Set<String> productIds = redisTemplate.opsForSet().members(syncBatchKey);
            if (productIds == null || productIds.isEmpty()) {
                return;
            }

            List<Product> products = repository.findByIdIn(new ArrayList<>(productIds));
            for (Product product : products) {
                String key = PRODUCT_VIEW_KEY_PREFIX + product.getId();

                String raw = redisTemplate.execute((RedisCallback<String>) connection -> {
                    byte[] keyBytes = redisTemplate.getStringSerializer().serialize(key);
                    byte[] value = connection.stringCommands().getDel(keyBytes);
                    return value != null ? redisTemplate.getStringSerializer().deserialize(value) : null;
                });

                if (raw == null) continue;

                try {
                    long delta = Long.parseLong(raw);
                    int safeDelta = (int) Math.min(Integer.MAX_VALUE, Math.max(0L, delta));
                    product.setViewCount(product.getViewCount() + safeDelta);
                } catch (NumberFormatException ignored) {
                }
            }

            repository.saveAll(products);
        } finally {
            redisTemplate.delete(syncBatchKey);
        }
    }

    @Transactional
    public void deleteProductById(String productId) {
        if (productId == null || productId.isBlank() || !repository.existsById(productId)) {
            throw new AppException(ErrorCode.PRODUCT_NOT_FOUND);
        }
        Product product = repository.findById(productId).get();
        product.setStatus(ProductStatus.INACTIVE);
        repository.save(product);
    }

    @Transactional
    public void addProduct(AddProductRequest request) {
        List<Image> imageEntities = List.of();
        if (request.getImages() != null && !request.getImages().isEmpty()) {
            imageEntities = request.getImages().stream()
                    .map(file -> {
                        try {
                            String url = cloudinaryService.uploadProductImage(file);
                            return Image.builder().url(url).build();
                        } catch (IOException e) {
                            throw new AppException(ErrorCode.UPLOAD_IMAGE_FAILED);
                        }
                    }).toList();
        }

        Product product = Product.builder()
                .name(request.getName())
                .size(request.getSize())
                .material(request.getMaterial())
                .quantity(request.getQuantity())
                .price(request.getPrice())
                .category(request.getCategory())
                .images(imageEntities)
                .status(ProductStatus.PENDING)
                .build();

        repository.save(product);
    }

    @Transactional
    public PagePagination<ProductResponse> getAllPendingProducts(int pageNum) {
        int offset = pageNum > 1 ? pageNum - 1 : 0;

        Pageable pageable = PageRequest.of(offset, limit, Sort.by("createdAt").descending());
        Page<Product> products = repository.findAllByStatus(pageable, ProductStatus.PENDING);

        if (products.isEmpty()) {
            return PagePagination.of(products, null);
        }
        Set<String> wishlistedProductIds = resolveWishlistedProductIds();
        List<ProductResponse> data = products.stream()
            .map(product -> mapper.toResponse(product, wishlistedProductIds))
                .toList();

        return PagePagination.of(products, data);
    }

    @Transactional
    public PagePagination<ProductResponse> getAllRejectedProducts(int pageNum) {
        int offset = pageNum > 1 ? pageNum - 1 : 0;

        Pageable pageable = PageRequest.of(offset, limit, Sort.by("createdAt").descending());
        Page<Product> products = repository.findAllByStatus(pageable, ProductStatus.REJECTED);

        if (products.isEmpty()) {
            return PagePagination.of(products, null);
        }
        Set<String> wishlistedProductIds = resolveWishlistedProductIds();
        List<ProductResponse> data = products.stream()
            .map(product -> mapper.toResponse(product, wishlistedProductIds))
                .toList();

        return PagePagination.of(products, data);
    }

    @Transactional
    public void setProductStatus(String productId, ProductStatus status) {
        if (productId == null || productId.isBlank() || !repository.existsById(productId)) {
            throw new AppException(ErrorCode.PRODUCT_NOT_FOUND);
        }
        Product product = repository.findById(productId).get();

        product.setStatus(status);

        repository.save(product);
    }

    public PagePagination<ProductResponse> searchProduct(String keyword, int pageNum) {
        int offset = pageNum > 1 ? pageNum - 1 : 0;

        if (keyword == null || keyword.isBlank()) {
            throw new AppException(ErrorCode.EMPTY_KEYWORD);
        }

        Pageable pageable = PageRequest.of(offset, limit, Sort.by("createdAt").descending());
        Page<Product> products = repository.searchProductsWithStatus(keyword, ProductStatus.ACTIVE, pageable);

        Set<String> wishlistedProductIds = resolveWishlistedProductIds();
        List<ProductResponse> data = products.stream()
            .map(product -> mapper.toResponse(product, wishlistedProductIds))
                .toList();

        return PagePagination.of(products, data);
    }

    public PagePagination<ProductResponse> filterProduct(int pageNum, List<String> brand, Double minPrice, Double maxPrice, String sort) {
        int offset = pageNum > 1 ? pageNum - 1 : 0;

        Sort sortOrder = Sort.by("createdAt").descending();

        if ("price_desc".equalsIgnoreCase(sort)) {
            sortOrder = Sort.by("price").descending();
        } else if ("price_asc".equalsIgnoreCase(sort)) {
            sortOrder = Sort.by("price").ascending();
        }

        Pageable pageable = PageRequest.of(offset, limit, sortOrder);

        Specification<Product> spec = Specification.where((root, query, cb) -> cb.conjunction());

        spec = spec.and((root, query, cb) -> cb.equal(root.get("status"), ProductStatus.ACTIVE));

        if (!CollectionUtils.isEmpty(brand)) {
            spec = spec.and(ProductSpecification.hasCategoryName(brand));
        }
        if (minPrice != null) {
            spec = spec.and(ProductSpecification.hasPriceGreaterThanOrEqual(minPrice));
        }
        if (maxPrice != null) {
            spec = spec.and(ProductSpecification.hasPriceLessThanOrEqual(maxPrice));
        }

        Page<Product> products = repository.findAll(spec, pageable);
        if (products.isEmpty()) {
            throw new AppException(ErrorCode.PRODUCT_NOT_FOUND);
        }

        Set<String> wishlistedProductIds = resolveWishlistedProductIds();
        List<ProductResponse> data = products.stream()
            .map(product -> mapper.toResponse(product, wishlistedProductIds))
                .toList();

        return PagePagination.of(products, data);
    }

        private Set<String> resolveWishlistedProductIds() {
        return JwtUtils.getCurrentUserId()
            .map(userId -> wishListRepository.findByUser_IdOrderByCreatedAtDesc(userId).stream()
                .map(wishList -> wishList.getProduct().getId())
                .collect(java.util.stream.Collectors.toCollection(HashSet::new)))
            .orElseGet(HashSet::new);
        }

}
