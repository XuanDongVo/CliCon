package com.server.controller;

import com.server.dto.request.review.ReviewRequest;
import com.server.dto.response.ApiResponse;
import com.server.dto.response.complaint.ComplaintResponse;
import com.server.entity.Review;
import com.server.service.ReviewService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/v1/review")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class ReviewController {
    ReviewService reviewService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Review>>> getReviewByProductId(
            @RequestParam("productId") String productId
    ) {
        List<Review> data = reviewService.getAllProductReview(productId);

        return ResponseEntity.ok(
                ApiResponse.<List<Review>>builder()
                        .success(true)
                        .code("GET_PRODUCT_REVIEWS_SUCCESS")
                        .message("Lấy danh sách đánh giá sản phẩm thành công")
                        .data(data)
                        .build()
        );

    }

    @PostMapping("/add")
    public ResponseEntity<ApiResponse<Void>> addReview(
            @RequestBody ReviewRequest request
    ) {
        reviewService.addReview(request);

        return ResponseEntity.ok(
                ApiResponse.<Void>builder()
                        .success(true)
                        .code("ADD_PRODUCT_REVIEW_SUCCESS")
                        .message("Thêm đánh giá sản phẩm thành công")
                        .data(null)
                        .build()
        );
    }
}
