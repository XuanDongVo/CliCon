package com.server.controller;

import com.server.dto.response.ApiResponse;
import com.server.service.AuctionWatchService;
import com.server.utils.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/v1/watch/auctions")
@RequiredArgsConstructor
public class AuctionWatchController {

    private final AuctionWatchService auctionWatchService;

    @PostMapping("/{auctionId}")
    public ResponseEntity<ApiResponse<Void>> watch(@PathVariable String auctionId) {
        String userId = JwtUtils.getCurrentUserId()
                .orElseThrow(() -> new IllegalStateException("Unauthorized"));

        auctionWatchService.watchAuction(auctionId, userId);

        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .code("WATCH_SUCCESS")
                .message("Auction watched")
                .build());
    }

    @DeleteMapping("/{auctionId}")
    public ResponseEntity<ApiResponse<Void>> unwatch(@PathVariable String auctionId) {
        String userId = JwtUtils.getCurrentUserId()
                .orElseThrow(() -> new IllegalStateException("Unauthorized"));

        auctionWatchService.unwatchAuction(auctionId, userId);

        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .code("UNWATCH_SUCCESS")
                .message("Auction unwatched")
                .build());
    }
}
