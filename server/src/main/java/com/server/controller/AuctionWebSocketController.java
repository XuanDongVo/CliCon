package com.server.controller;

import com.server.dto.response.auction.BidUpdateEvent;
import com.server.dto.request.auction.PlaceBidRequest;
import com.server.dto.response.auction.PlaceBidResponse;
import com.server.service.AuctionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Controller;

import java.time.LocalDateTime;

/**
 * WebSocket message controller for real-time auction updates
 * 
 * STOMP message flow:
 * 1. Client sends bid request to /app/auction/{auctionId}/bid
 * 2. Server validates and processes bid
 * 3. Server publishes BidUpdateEvent to /topic/auction/{auctionId}
 * 4. All connected clients receive real-time update
 */
@Controller
@RequiredArgsConstructor
@Slf4j
public class AuctionWebSocketController {

    private final AuctionService auctionService;
    private final SimpMessagingTemplate messagingTemplate;

    /**
     * Handle bid placement via WebSocket
     * Message mapping: /app/auction/{auctionId}/bid
     * 
     * @param auctionId Target auction ID
     * @param request Bid amount in the request payload
     * @param authentication Current user's authentication
     */
    @MessageMapping("/auction/{auctionId}/bid")
    public void handleBidPlacement(
        @DestinationVariable String auctionId,
        @Payload PlaceBidRequest request,
        Authentication authentication
    ) {
        try {
            if (authentication == null) {
                // Get authentication from SecurityContext
                authentication = SecurityContextHolder.getContext().getAuthentication();
            }

            if (authentication == null || !authentication.isAuthenticated()) {
                log.warn("Unauthorized bid attempt on auction: {}", auctionId);
                return;
            }

            String userId = authentication.getName();

            // Place bid through service
            PlaceBidResponse response = auctionService.placeBid(auctionId, userId, request);

            // Broadcast bid update to all subscribers of this auction
            BidUpdateEvent event = new BidUpdateEvent(
                auctionId,
                response.bidId(),
                userId,
                authentication.getName(), // username
                response.newPrice(),
                LocalDateTime.now()
            );

            // Send to all users subscribed to this auction's topic
            messagingTemplate.convertAndSend(
                "/topic/auction/" + auctionId,
                event
            );

            log.info("Bid placed and broadcasted for auction: {}", auctionId);

        } catch (IllegalArgumentException e) {
            log.error("Invalid bid: {}", e.getMessage());
            // Send error message back to the user
            messagingTemplate.convertAndSendToUser(
                authentication.getName(),
                "/queue/errors",
                "Bid error: " + e.getMessage()
            );
        } catch (Exception e) {
            log.error("Error processing bid for auction: {}", auctionId, e);
            messagingTemplate.convertAndSendToUser(
                authentication.getName(),
                "/queue/errors",
                "Server error: " + e.getMessage()
            );
        }
    }
}
