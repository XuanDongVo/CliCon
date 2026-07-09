package com.server.utils;

import com.server.service.AuctionService;
import com.server.service.AuctionOrderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

/**
 * Scheduled tasks for auction state management
 * Runs periodically to:
 * 1. Auto-open auctions that have reached start_time
 * 2. Auto-end auctions that reached end_time or inactivity timeout
 */
@Service
@RequiredArgsConstructor
@Slf4j
@EnableScheduling
public class AuctionScheduler {

    private final AuctionService auctionService;
    private final AuctionOrderService auctionOrderService;

    /**
     * Open scheduled auctions - runs every 10 seconds
     * Checks for SCHEDULED auctions where start_time has passed
     */
    @Scheduled(fixedDelay = 10000)
    public void openScheduledAuctions() {
        try {
            log.debug("Checking for auctions to open...");
            // auctionService.openScheduledAuctions();
        } catch (Exception e) {
            log.error("Error opening scheduled auctions", e);
        }
    }

    /**
     * End expired auctions - runs every 30 seconds
     * Checks for OPEN auctions that should end based on:
     * - Reached end_time
     * - Exceeded inactivity timeout
     */
//    @Scheduled(fixedDelay = 30000)
//    public void endExpiredAuctions() {
//        try {
//            log.debug("Checking for auctions to end...");
//            auctionService.endExpiredAuctions();
//        } catch (Exception e) {
//            log.error("Error ending expired auctions", e);
//        }
//    }

    @Scheduled(fixedDelay = 60000)
    public void expireOverdueAuctionOrders() {
        try {
            int expiredCount = auctionOrderService.expireOverdueOrders();
            if (expiredCount > 0) {
                log.info("Expired {} overdue auction payment orders", expiredCount);
            }
        } catch (Exception e) {
            log.error("Error expiring overdue auction payment orders", e);
        }
    }
}
