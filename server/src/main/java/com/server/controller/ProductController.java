package com.server.controller;

import com.server.dto.request.product.AddProductRequest;
import com.server.dto.response.ApiResponse;
import com.server.dto.response.HomepageProductsResponse;
import com.server.dto.response.ProductResponse;
import com.server.enums.ProductStatus;
import com.server.pagination.PagePagination;
import com.server.service.ProductService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.json.JsonMapper;

import java.util.List;

@RestController
@RequestMapping("v1/products")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class ProductController {
    ProductService service;
    private final JsonMapper.Builder builder;

    // get all product
    @GetMapping
    public ResponseEntity<ApiResponse<PagePagination<ProductResponse>>> getAllProducts(
            @RequestParam(name = "page", required = false) int offset) {
        PagePagination<ProductResponse> products = service.getAllProducts(offset);
        return ResponseEntity.ok(
                ApiResponse.<PagePagination<ProductResponse>>builder()
                        .code(String.valueOf(HttpStatus.OK.value()))
                        .success(true)
                        .message(products.getTotalElements() + " products were found")
                        .data(products)
                        .build());
    }

    // get product by id
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ProductResponse>> getAllProductById(
            @PathVariable(name = "id") String productId) {
        ProductResponse product = service.getProductById(productId);
        return ResponseEntity.ok(ApiResponse.<ProductResponse>builder()
                .success(true)
                .code(String.valueOf(HttpStatus.OK.value()))
                .message("Successfully find product with id:" + productId)
                .data(product)
                .build());
    }

    @GetMapping("/best-selling")
    public ResponseEntity<ApiResponse<List<ProductResponse>>> getBestSellingProducts() {
        List<ProductResponse> products = service.getBestSellingProducts();
        return ResponseEntity.ok(ApiResponse.<List<ProductResponse>>builder()
                .success(true)
                .code(String.valueOf(HttpStatus.OK.value()))
                .message("Best selling products fetched successfully")
                .data(products)
                .build());
    }

    @GetMapping("/newest")
    public ResponseEntity<ApiResponse<List<ProductResponse>>> getNewestProducts() {
        List<ProductResponse> products = service.getNewestProducts();
        return ResponseEntity.ok(ApiResponse.<List<ProductResponse>>builder()
                .success(true)
                .code(String.valueOf(HttpStatus.OK.value()))
                .message("Newest products fetched successfully")
                .data(products)
                .build());
    }

    @GetMapping("/most-viewed")
    public ResponseEntity<ApiResponse<List<ProductResponse>>> getMostViewedProducts() {
        List<ProductResponse> products = service.getMostViewedProducts();
        return ResponseEntity.ok(ApiResponse.<List<ProductResponse>>builder()
                .success(true)
                .code(String.valueOf(HttpStatus.OK.value()))
                .message("Most viewed products fetched successfully")
                .data(products)
                .build());
    }

    @GetMapping("/homepage")
    public ResponseEntity<ApiResponse<HomepageProductsResponse>> getHomepageProducts() {
        HomepageProductsResponse homepageProducts = service.getHomepageProducts();
        return ResponseEntity.ok(ApiResponse.<HomepageProductsResponse>builder()
                .success(true)
                .code(String.valueOf(HttpStatus.OK.value()))
                .message("Homepage products fetched successfully")
                .data(homepageProducts)
                .build());
    }

    @PostMapping("/{id}/view")
    public ResponseEntity<ApiResponse<Void>> trackProductView(
            @PathVariable(name = "id") String productId,
            HttpServletRequest request
    ) {
        String viewerKey = resolveViewerKey(request);
        service.trackProductView(productId, viewerKey);

        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .code(String.valueOf(HttpStatus.OK.value()))
                .message("Product view tracked successfully")
                .data(null)
                .build());
    }

    private String resolveViewerKey(HttpServletRequest request) {
        String userId = request.getUserPrincipal() != null ? request.getUserPrincipal().getName() : null;
        if (userId != null && !userId.isBlank()) {
            return "u:" + userId;
        }

        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            String firstIp = forwarded.split(",")[0].trim();
            if (!firstIp.isBlank()) {
                return "ip:" + firstIp;
            }
        }

        String remoteAddr = request.getRemoteAddr();
        return remoteAddr == null || remoteAddr.isBlank() ? "anonymous" : "ip:" + remoteAddr;
    }

    @PostMapping("/delete-product")
    public ResponseEntity<ApiResponse<Void>> deleteProduct(
            @RequestParam String productId) {

        service.deleteProductById(productId);

        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .code(String.valueOf(HttpStatus.OK.value()))
                .data(null)
                .build());
    }

    @PostMapping(value = "/add-product", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Void>> addProduct(
            @ModelAttribute AddProductRequest request
    ) {
        service.addProduct(request);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .code(String.valueOf(HttpStatus.OK.value()))
                .message("Add new product successfully")
                .data(null)
                .build());
    }

    @GetMapping("/all-pending-products")
    public ResponseEntity<ApiResponse<PagePagination<ProductResponse>>> getPendingProducts(
            @RequestParam(name = "page", required = false) int offset) {
        PagePagination<ProductResponse> products = service.getAllPendingProducts(offset);
        return ResponseEntity.ok(
                ApiResponse.<PagePagination<ProductResponse>>builder()
                        .code(String.valueOf(HttpStatus.OK.value()))
                        .success(true)
                        .message(products.getTotalElements() + " pending products were found")
                        .data(products)
                        .build());
    }

    @GetMapping("/all-rejected-products")
    public ResponseEntity<ApiResponse<PagePagination<ProductResponse>>> getRejectedProducts(
            @RequestParam(name = "page", required = false) int offset) {
        PagePagination<ProductResponse> products = service.getAllRejectedProducts(offset);
        return ResponseEntity.ok(
                ApiResponse.<PagePagination<ProductResponse>>builder()
                        .code(String.valueOf(HttpStatus.OK.value()))
                        .success(true)
                        .message(products.getTotalElements() + " rejected products were found")
                        .data(products)
                        .build());
    }

    @PostMapping("/approve-product")
    public ResponseEntity<ApiResponse<Void>> approveProduct(
            @RequestParam String productId
    ) {
        service.setProductStatus(productId, ProductStatus.ACTIVE);

        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .code(String.valueOf(HttpStatus.OK.value()))
                .message("Approve product with id: " + productId)
                .data(null)
                .build());
    }

    @PostMapping("/reject-product")
    public ResponseEntity<ApiResponse<Void>> rejectProduct(
            @RequestParam String productId
    ) {
        service.setProductStatus(productId, ProductStatus.REJECTED);

        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .code(String.valueOf(HttpStatus.OK.value()))
                .message("Rejected product with id: " + productId)
                .data(null)
                .build());
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<PagePagination<ProductResponse>>> search(
            @RequestParam(required = false) String keyword,
            @RequestParam(name = "page", required = false) int offset) {
        PagePagination<ProductResponse> products = service.searchProduct(keyword, offset);
        return ResponseEntity.ok(
                ApiResponse.<PagePagination<ProductResponse>>builder()
                        .code(String.valueOf(HttpStatus.OK.value()))
                        .success(true)
                        .message(products.getTotalElements() + " products were found")
                        .data(products)
                        .build());
    }

    @GetMapping("/filter")
    public ResponseEntity<ApiResponse<PagePagination<ProductResponse>>> filterProducts(
            @RequestParam(name = "page", required = false, defaultValue = "1") int offset,
            @RequestParam(name = "category", required = false) List<String> category,
            @RequestParam(name = "minPrice", required = false) Double minPrice,
            @RequestParam(name = "maxPrice", required = false) Double maxPrice,
            @RequestParam(name = "sort", required = false) String sort
    ) {
        PagePagination<ProductResponse> products = service.filterProduct(offset, category, minPrice, maxPrice, sort);

        return ResponseEntity.ok(
                ApiResponse.<PagePagination<ProductResponse>>builder()
                        .code(String.valueOf(HttpStatus.OK.value()))
                        .success(true)
                        .message(products.getTotalElements() + " products were found")
                        .data(products)
                        .build());
    }


}
