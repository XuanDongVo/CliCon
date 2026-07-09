package com.server.controller;

import com.server.dto.request.auction.PlaceBidRequest;
import com.server.dto.response.ApiResponse;
import com.server.dto.response.auction.AuctionDetailResponse;
import com.server.dto.response.auction.AuctionListResponse;
import com.server.dto.response.auction.BidHistoryResponse;
import com.server.dto.response.auction.PlaceBidResponse;
import com.server.service.AuctionService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/v1/auctions")
@RequiredArgsConstructor
public class AuctionController {

    private final AuctionService auctionService;

    @GetMapping("")
    public ResponseEntity<ApiResponse<Page<AuctionListResponse>>> getAuctions(
            @PageableDefault(size = 20) Pageable pageable
    ) {
        try {
            Page<AuctionListResponse> data = auctionService.getVisibleAuctions(pageable);

            return ResponseEntity.ok(ApiResponse.<Page<AuctionListResponse>>builder()
                    .success(true)
                    .code("200")
                    .message("Get active auctions successfully")
                    .data(data)
                    .build());

        } catch (Exception ex) {
            return failure(ex);
        }
    }

    @GetMapping("/active")
    public ResponseEntity<ApiResponse<Page<AuctionListResponse>>> getActiveAuctions(
            @PageableDefault(size = 20) Pageable pageable
    ) {
        try {
            Page<AuctionListResponse> data = auctionService.getActiveAuctions(pageable);

            return ResponseEntity.ok(ApiResponse.<Page<AuctionListResponse>>builder()
                    .success(true)
                    .code("200")
                    .message("Get active auctions successfully")
                    .data(data)
                    .build());

        } catch (Exception ex) {
            return failure(ex);
        }
    }


    @GetMapping("/{auctionId}")
    public ResponseEntity<ApiResponse<AuctionDetailResponse>> getAuctionDetail(
            @PathVariable String auctionId
    ) {
        try {
            AuctionDetailResponse data = auctionService.getAuctionDetail(auctionId);

            return ResponseEntity.ok(ApiResponse.<AuctionDetailResponse>builder()
                    .success(true)
                    .code("200")
                    .message("Get auction detail successfully")
                    .data(data)
                    .build());

        } catch (Exception ex) {
            return failure(ex);
        }
    }


    @GetMapping("/{auctionId}/bids")
    public ResponseEntity<ApiResponse<List<BidHistoryResponse>>> getBidHistory(
            @PathVariable String auctionId
    ) {
        try {
            List<BidHistoryResponse> data = auctionService.getBidHistory(auctionId);

            return ResponseEntity.ok(ApiResponse.<List<BidHistoryResponse>>builder()
                    .success(true)
                    .code("200")
                    .message("Get bid history successfully")
                    .data(data)
                    .build());

        } catch (Exception ex) {
            return failure(ex);
        }
    }


    @PostMapping("/{auctionId}/bid")
    public ResponseEntity<ApiResponse<PlaceBidResponse>> placeBid(
            @PathVariable String auctionId,
            @RequestBody PlaceBidRequest request,
            Authentication authentication
    ) {
        try {
            if (authentication == null || !authentication.isAuthenticated()) {
                return ResponseEntity.status(401).body(
                        ApiResponse.<PlaceBidResponse>builder()
                                .success(false)
                                .code("401")
                                .message("Unauthorized")
                                .data(null)
                                .build()
                );
            }

            String userId = authentication.getName();
            PlaceBidResponse data = auctionService.placeBid(auctionId, userId, request);

            return ResponseEntity.ok(ApiResponse.<PlaceBidResponse>builder()
                    .success(true)
                    .code("200")
                    .message("Place bid successfully")
                    .data(data)
                    .build());

        } catch (Exception ex) {
            return failure(ex);
        }
    }


    private <T> ResponseEntity<ApiResponse<T>> failure(Exception ex) {
        return ResponseEntity.badRequest().body(
                ApiResponse.<T>builder()
                        .success(false)
                        .code("400")
                        .message(ex.getMessage())
                        .data(null)
                        .build()
        );
    }
}
