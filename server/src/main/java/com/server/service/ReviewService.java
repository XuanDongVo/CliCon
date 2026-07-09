package com.server.service;

import com.server.dto.request.review.ReviewRequest;
import com.server.entity.OrderItem;
import com.server.entity.Review;
import com.server.repository.OrderItemRepository;
import com.server.repository.ReviewRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class ReviewService {
    ReviewRepository reviewRepository;
    OrderItemRepository orderItemRepository;

    public List<Review> getAllProductReview(String productId) {
        return reviewRepository.findAllByProductId(productId);
    }

    public void addReview(ReviewRequest request) {
        OrderItem item = orderItemRepository.findById(request.orderItemId())
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy OrderItem"));
        item.setReviewed(true);
        orderItemRepository.save(item);

        Review review = Review.builder()
                .content(request.content())
                .rating(request.rating())
                .productId(request.productId())
                .build();
        reviewRepository.save(review);
    }
}
