package com.server.enums;

public enum ComplaintType {
    PRODUCT_NOT_AS_DESCRIBED,
    PRODUCT_DAMAGED,

    AUCTION_BID_PROBLEM,
    AUCTION_RESULT_PROBLEM,

    PAYMENT_PROBLEM,
    SHIPPING_PROBLEM,
    SELLER_NO_RESPONSE,
    OTHER,

    // Giữ lại để đọc dữ liệu cũ nếu database đã có AUCTION_PROBLEM.
    // FE mới không gửi loại này nữa.
    @Deprecated
    AUCTION_PROBLEM
}
