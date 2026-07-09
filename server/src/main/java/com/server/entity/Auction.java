package com.server.entity;

import com.server.enums.AuctionStatus;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.experimental.FieldDefaults;
import java.time.LocalDateTime;

/**
 * Auction entity - represents an active or completed auction for a product
 * Uses Redis for caching current price and last_bid_time for high-performance lookups
 * Supports multiple end conditions: time-based, inactivity-based, or max_price (buy now)
 */
@Entity
@Table(name = "auctions", indexes = {
    @Index(name = "idx_product_id", columnList = "product_id"),
    @Index(name = "idx_seller_id", columnList = "seller_id"),
    @Index(name = "idx_status", columnList = "status"),
    @Index(name = "idx_end_time", columnList = "end_time")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class Auction extends BaseEntity {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    BidProduct product;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "seller_id", nullable = false)
    User seller;

    @Column(nullable = false)
    Double startPrice;

    @Column(nullable = false)
    Double currentPrice;

    // Optional: Auction ends if someone bids >= maxPrice (buy now feature)
    Double maxPrice;

    @Column(nullable = false)
    LocalDateTime startTime;

    // Optional: Auction ends at this time (if null, only inactivity/max_price can end it)
    LocalDateTime endTime;

    // Last time a bid was placed (used for inactivity timeout)
    LocalDateTime lastBidTime;

    // Inactivity timeout in seconds (e.g., 120 = 2 minutes)
    // If no bids received within this period after lastBidTime, auction ends
    @Column(nullable = false)
    Integer inactivityLimitSeconds;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    AuctionStatus status;

    // Winner is the user with the highest bid when auction ends
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "winner_id")
    User winner;

    /**
     * Check if auction can accept bids
     * @return true if auction is currently OPEN and accepting bids
     */
    public boolean isActive() {
        return this.status == AuctionStatus.OPEN;
    }

    /**
     * Check if this auction should auto-transition from SCHEDULED to OPEN
     * @param now current time
     * @return true if auction should be opened
     */
    public boolean shouldOpenNow(LocalDateTime now) {
        return this.status == AuctionStatus.SCHEDULED && 
               now.isAfter(this.startTime);
    }

    /**
     * Check if auction should end based on time or inactivity
     * @param now current time
     * @return true if auction should be marked as ENDED
     */
    public boolean shouldEndNow(LocalDateTime now) {
        if (this.status != AuctionStatus.OPEN) {
            return false;
        }

        // End condition 1: Reached end_time
        if (this.endTime != null && now.isAfter(this.endTime)) {
            return true;
        }

        // End condition 2: Inactivity timeout
        if (this.lastBidTime != null && this.inactivityLimitSeconds != null) {
            long secondsSinceLastBid = 
                java.time.temporal.ChronoUnit.SECONDS
                    .between(this.lastBidTime, now);
            if (secondsSinceLastBid >= this.inactivityLimitSeconds) {
                return true;
            }
        }

        return false;
    }
}
