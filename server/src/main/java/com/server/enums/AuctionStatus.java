package com.server.enums;

/**
 * Auction lifecycle status
 * DRAFT: Created but not yet scheduled
 * SCHEDULED: Waiting for start_time
 * OPEN: Active and accepting bids
 * ENDED: Concluded, no more bids allowed
 * CANCELLED: Seller cancelled the auction
 */
public enum AuctionStatus {
    DRAFT,
    SCHEDULED,
    OPEN,
    ENDED,
    CANCELLED
}
