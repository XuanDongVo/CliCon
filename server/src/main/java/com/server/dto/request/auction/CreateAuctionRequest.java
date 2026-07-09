package com.server.dto.request.auction;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Request DTO for creating a new auction
 */
public record CreateAuctionRequest(
        @NotNull(message = "Thông tin sản phẩm đấu giá không được để trống")
        @Valid
        BidProductRequest bidProduct,

        @NotNull(message = "Giá khởi điểm không được để trống")
        @Positive(message = "Giá khởi điểm phải lớn hơn 0")
        Double startPrice,

        @Positive(message = "Giá mua ngay phải lớn hơn 0")
        Double maxPrice,          // Optional: buy now price

        @NotNull(message = "Thời gian bắt đầu không được để trống")
        LocalDateTime startTime,

        LocalDateTime endTime,    // Optional: time-based end

        @Min(value = 120, message = "Thời gian gia hạn tối thiểu là 120 giây")
        Integer inactivityLimitSeconds  // Default: 120 (2 minutes)
) {
    public record BidProductRequest(
            @NotBlank(message = "Tên sản phẩm đấu giá không được để trống")
            String name,
            String imageUrl,
            List<String> imageUrls
    ) {
    }
}
