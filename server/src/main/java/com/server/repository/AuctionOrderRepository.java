package com.server.repository;

import com.server.entity.AuctionOrder;
import com.server.enums.AuctionOrderStatus;
import com.server.enums.AuctionPaymentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface AuctionOrderRepository extends JpaRepository<AuctionOrder, String> {
    @EntityGraph(attributePaths = {"auction", "auction.product", "auction.product.images", "winner", "seller"})
    Optional<AuctionOrder> findByAuction_Id(String auctionId);

    @EntityGraph(attributePaths = {"auction", "auction.product", "auction.product.images", "winner", "seller"})
    Optional<AuctionOrder> findByIdAndWinner_Id(String id, String winnerId);

    @EntityGraph(attributePaths = {"auction", "auction.product", "auction.product.images", "winner", "seller"})
    Optional<AuctionOrder> findByVnpTxnRef(String vnpTxnRef);

    @EntityGraph(attributePaths = {"auction", "auction.product", "auction.product.images", "winner", "seller"})
    Page<AuctionOrder> findByWinner_IdOrderByCreatedAtDesc(String winnerId, Pageable pageable);

    @EntityGraph(attributePaths = {"auction", "auction.product", "auction.product.images", "winner", "seller"})
    Page<AuctionOrder> findBySeller_IdOrderByCreatedAtDesc(String sellerId, Pageable pageable);

    @EntityGraph(attributePaths = {"auction", "auction.product", "auction.product.images", "winner", "seller"})
    @Query("""
            SELECT ao FROM AuctionOrder ao
            WHERE ao.paymentStatus = :paymentStatus
                AND ao.orderStatus = :orderStatus
                AND ao.paymentDeadlineAt IS NOT NULL
                AND ao.paymentDeadlineAt <= :now
            """)
    List<AuctionOrder> findOverdueOrders(
            @Param("paymentStatus") AuctionPaymentStatus paymentStatus,
            @Param("orderStatus") AuctionOrderStatus orderStatus,
            @Param("now") LocalDateTime now
    );
}