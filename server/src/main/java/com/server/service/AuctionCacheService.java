package com.server.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.concurrent.TimeUnit;

/**
 * Service for managing Redis cache for auction data
 * Provides high-speed access to frequently accessed auction information
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AuctionCacheService {

    private final RedisTemplate<String, Object> redisTemplate;

    private static final String AUCTION_PRICE_KEY = "auction:price:";
    private static final String AUCTION_LAST_BID_TIME_KEY = "auction:last_bid_time:";
    private static final String AUCTION_LOCK_KEY = "auction:lock:";
    private static final String AUCTION_LOCK_TTL_SECONDS = "5"; // Lock expires after 5 seconds

    /**
     * Get current price from cache
     * @param auctionId The auction ID
     * @return Current price or null if not cached
     */
    public Double getCurrentPrice(String auctionId) {
        try {
            Object price = redisTemplate.opsForValue().get(AUCTION_PRICE_KEY + auctionId);
            return price != null ? Double.parseDouble(price.toString()) : null;
        } catch (Exception e) {
            log.error("Error getting current price for auction: {}", auctionId, e);
            return null;
        }
    }

    /**
     * Cache current price with TTL
     * @param auctionId The auction ID
     * @param price The price to cache
     */
    public void setCurrentPrice(String auctionId, Double price) {
        try {
            redisTemplate.opsForValue().set(
                AUCTION_PRICE_KEY + auctionId, 
                price, 
                1, 
                TimeUnit.HOURS
            );
        } catch (Exception e) {
            log.error("Error setting current price for auction: {}", auctionId, e);
        }
    }

    /**
     * Get last bid time from cache
     * @param auctionId The auction ID
     * @return Last bid time or null if not cached
     */
    public LocalDateTime getLastBidTime(String auctionId) {
        try {
            Object lastBidTime = redisTemplate.opsForValue().get(AUCTION_LAST_BID_TIME_KEY + auctionId);
            return lastBidTime != null ? LocalDateTime.parse(lastBidTime.toString()) : null;
        } catch (Exception e) {
            log.error("Error getting last bid time for auction: {}", auctionId, e);
            return null;
        }
    }

    /**
     * Cache last bid time with TTL
     * @param auctionId The auction ID
     * @param lastBidTime The last bid time to cache
     */
    public void setLastBidTime(String auctionId, LocalDateTime lastBidTime) {
        try {
            redisTemplate.opsForValue().set(
                AUCTION_LAST_BID_TIME_KEY + auctionId, 
                lastBidTime.toString(), 
                1, 
                TimeUnit.HOURS
            );
        } catch (Exception e) {
            log.error("Error setting last bid time for auction: {}", auctionId, e);
        }
    }

    /**
     * Try to acquire a distributed lock for an auction
     * Uses SET NX EX strategy for atomic lock acquisition
     * @param auctionId The auction ID
     * @return true if lock acquired, false otherwise
     */
    public boolean acquireLock(String auctionId) {
        try {
            Boolean locked = redisTemplate.opsForValue().setIfAbsent(
                AUCTION_LOCK_KEY + auctionId, 
                "locked", 
                5, 
                TimeUnit.SECONDS
            );
            return locked != null && locked;
        } catch (Exception e) {
            log.error("Error acquiring lock for auction: {}", auctionId, e);
            return false;
        }
    }

    /**
     * Release a distributed lock for an auction
     * @param auctionId The auction ID
     */
    public void releaseLock(String auctionId) {
        try {
            redisTemplate.delete(AUCTION_LOCK_KEY + auctionId);
        } catch (Exception e) {
            log.error("Error releasing lock for auction: {}", auctionId, e);
        }
    }

    /**
     * Clear all cache for an auction
     * @param auctionId The auction ID
     */
    public void invalidateAuctionCache(String auctionId) {
        try {
            redisTemplate.delete(AUCTION_PRICE_KEY + auctionId);
            redisTemplate.delete(AUCTION_LAST_BID_TIME_KEY + auctionId);
        } catch (Exception e) {
            log.error("Error invalidating cache for auction: {}", auctionId, e);
        }
    }
}
