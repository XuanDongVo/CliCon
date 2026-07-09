package com.server.dto.rabbitMQ;

public record DailyAuctionDigestItem(
        String image,
        String title,
        String price,
        String id
) {
}