package com.server.repository;

import com.server.entity.Bid;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BidRepository extends JpaRepository<Bid, String> {

    /**
     * Find all bids for an auction ordered by amount descending
     */
    List<Bid> findByAuctionIdOrderByAmountDesc(String auctionId);

    /**
     * Find all bids for an auction ordered by creation time descending
     */
    List<Bid> findByAuctionIdOrderByCreatedAtDesc(String auctionId);

    /**
     * Find highest bid for an auction
     */
    @Query("""
        SELECT b FROM Bid b WHERE b.auction.id = :auctionId 
        ORDER BY b.amount DESC LIMIT 1
    """)
    Optional<Bid> findHighestBidForAuction(@Param("auctionId") String auctionId);

    /**
     * Count bids for an auction
     */
    long countByAuctionId(String auctionId);

    /**
     * Find user's bids on an auction
     */
    List<Bid> findByAuctionIdAndUserId(String auctionId, String userId);

    /**
     * Check if user has bid on auction
     */
    boolean existsByAuctionIdAndUserId(String auctionId, String userId);
}
