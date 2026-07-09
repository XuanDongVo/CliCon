package com.server.enums;

public enum ComplaintTargetType {
    ORDER,
    AUCTION_SESSION,
    OTHER,

    // Giữ lại để đọc dữ liệu cũ trong database nếu trước đó đã từng lưu PRODUCT.
    // FE mới không gửi PRODUCT nữa.
    @Deprecated
    PRODUCT,

    // Giữ lại để tránh lỗi parse enum với dữ liệu cũ.
    // FE mới dùng AUCTION_SESSION thay cho các loại đấu giá cũ.
    @Deprecated
    AUCTION_ORDER,

    @Deprecated
    AUCTION
}
