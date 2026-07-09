package com.server.repository;

import com.server.entity.AuctionSubcription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface AuctionSubcriptionRepository extends JpaRepository<AuctionSubcription, String> {

    Optional<AuctionSubcription> findByAuctionIdAndUserId(String auctionId, String userId);

    @Query("select s.email from AuctionSubcription s where s.auctionId = :auctionId and s.active = true")
    List<String> findActiveEmailsByAuctionId(@Param("auctionId") String auctionId);
}
