package com.server.utils;

import com.server.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class ProductViewSyncScheduler {

    private final ProductService productService;

    @Scheduled(cron = "0 */5 * * * *")
    public void syncProductViews() {
        productService.syncViewCountsFromRedis();
    }
}
