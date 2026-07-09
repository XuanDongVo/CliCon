package com.server.repository;

import com.server.entity.Auction;
import com.server.enums.AuctionStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface AuctionRepository extends JpaRepository<Auction, String> {


    Optional<Auction> findById(String id);

    Page<Auction> findByStatus(AuctionStatus status, Pageable pageable);


    @Query("""
    SELECT a FROM Auction a
    WHERE a.status IN :statuses
    ORDER BY 
        CASE 
            WHEN a.status = com.server.enums.AuctionStatus.OPEN THEN 0
            WHEN a.status = com.server.enums.AuctionStatus.SCHEDULED THEN 1
            ELSE 2
        END
""")
    Page<Auction> findVisibleAuctions(
            @Param("statuses") List<AuctionStatus> statuses,
            Pageable pageable
    );


    Page<Auction> findBySellerId(String sellerId, Pageable pageable);

    @EntityGraph(attributePaths = {"product", "product.images", "seller", "winner"})
    @Query("""
        SELECT a FROM Auction a
        WHERE (:keyword IS NULL OR LOWER(a.product.name) LIKE LOWER(CONCAT('%', :keyword, '%')))
          AND (:status IS NULL OR a.status = :status)
        ORDER BY a.createdAt DESC
    """)
    Page<Auction> findAdminAuctions(
            @Param("keyword") String keyword,
            @Param("status") AuctionStatus status,
            Pageable pageable
    );


    @EntityGraph(attributePaths = {"product", "product.images"})
    List<Auction> findByStartTimeBetweenOrderByStartTimeAsc(LocalDateTime start, LocalDateTime end);

    /**
     * Find auctions that should be opened (SCHEDULED and startTime has passed)
     */
    @Query("SELECT a FROM Auction a WHERE a.status = 'SCHEDULED' AND a.startTime <= :now")
    List<Auction> findScheduledAuctionsToOpen(@Param("now") LocalDateTime now);

    /**
     * Find auctions that should end due to time or inactivity
     */
    @Query("""
        SELECT a FROM Auction a WHERE a.status = 'OPEN' AND (
            (a.endTime IS NOT NULL AND a.endTime <= :now) OR
            (a.lastBidTime IS NOT NULL)
        )
    """)
    List<Auction> findAuctionsToEnd(@Param("now") LocalDateTime now);

    /**
     * Find by product ID
     */
    Optional<Auction> findByProductId(String productId);

    /**
     * Find active auctions by product ID
     */
    List<Auction> findByProductIdAndStatus(String productId, AuctionStatus status);
}
