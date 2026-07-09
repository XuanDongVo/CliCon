package com.server.controller;

import com.server.dto.request.auction.UpdateAuctionRequest;
import com.server.dto.response.ApiResponse;
import com.server.dto.response.auction.AuctionDetailResponse;
import com.server.dto.response.auction.AuctionListResponse;
import com.server.enums.AuctionStatus;
import com.server.service.AuctionService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/v1/admin/auctions")
@RequiredArgsConstructor
public class AdminAuctionController {

    private final AuctionService auctionService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<AuctionListResponse>>> getAdminAuctions(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) AuctionStatus status,
            @PageableDefault(size = 20) Pageable pageable
    ) {
        try {
            Page<AuctionListResponse> data = auctionService.getAdminAuctions(keyword, status, pageable);

            return ResponseEntity.ok(ApiResponse.<Page<AuctionListResponse>>builder()
                    .success(true)
                    .code("200")
                    .message("Get admin auctions successfully")
                    .data(data)
                    .build());
        } catch (Exception ex) {
            return failure(ex);
        }
    }

    @GetMapping("/{auctionId}")
    public ResponseEntity<ApiResponse<AuctionDetailResponse>> getAdminAuctionDetail(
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

    @PutMapping("/{auctionId}")
    public ResponseEntity<ApiResponse<AuctionDetailResponse>> updateAuction(
            @PathVariable String auctionId,
            @RequestBody UpdateAuctionRequest request
    ) {
        try {
            AuctionDetailResponse data = auctionService.updateAuctionByAdmin(auctionId, request);

            return ResponseEntity.ok(ApiResponse.<AuctionDetailResponse>builder()
                    .success(true)
                    .code("200")
                    .message("Update auction successfully")
                    .data(data)
                    .build());
        } catch (Exception ex) {
            return failure(ex);
        }
    }

    @DeleteMapping("/{auctionId}")
    public ResponseEntity<ApiResponse<Void>> deleteAuction(
            @PathVariable String auctionId
    ) {
        try {
            auctionService.deleteAuctionByAdmin(auctionId);

            return ResponseEntity.ok(ApiResponse.<Void>builder()
                    .success(true)
                    .code("200")
                    .message("Delete auction successfully")
                    .data(null)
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
