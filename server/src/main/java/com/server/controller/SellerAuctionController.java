package com.server.controller;

import com.server.dto.request.auction.CreateAuctionRequest;
import com.server.dto.response.ApiResponse;
import com.server.dto.response.auction.AuctionDetailResponse;
import com.server.dto.response.auction.AuctionListResponse;
import com.server.service.AuctionService;
import com.server.service.CloudinaryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/v1/seller/auctions")
@RequiredArgsConstructor
public class SellerAuctionController {

    private final AuctionService auctionService;
    private final CloudinaryService cloudinaryService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<AuctionListResponse>>> getSellerAuctions(
            @PageableDefault(size = 20) Pageable pageable,
            Authentication authentication
    ) {
        try {
            String sellerId = getCurrentUserId(authentication);
            Page<AuctionListResponse> data = auctionService.getSellerAuctions(sellerId, pageable);

            return ResponseEntity.ok(
                    ApiResponse.<Page<AuctionListResponse>>builder()
                            .success(true)
                            .code("200")
                            .message("Get seller auctions successfully")
                            .data(data)
                            .build()
            );
        } catch (Exception ex) {
            return failure(ex);
        }
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ApiResponse<AuctionDetailResponse>> createAuction(
            @Valid @RequestBody CreateAuctionRequest request,
            Authentication authentication
    ) {
        try {
            String sellerId = getCurrentUserId(authentication);
            AuctionDetailResponse data = auctionService.createAuction(sellerId, request);

            return ResponseEntity.ok(
                    ApiResponse.<AuctionDetailResponse>builder()
                            .success(true)
                            .code("200")
                            .message("Create auction successfully")
                            .data(data)
                            .build()
            );
        } catch (Exception ex) {
            return failure(ex);
        }
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<AuctionDetailResponse>> createAuctionWithImages(
            @Valid @RequestPart("request") CreateAuctionRequest request,
            @RequestPart(value = "files", required = false) List<MultipartFile> files,
            Authentication authentication
    ) {
        try {
            String sellerId = getCurrentUserId(authentication);
            AuctionDetailResponse data = auctionService.createAuctionWithImages(sellerId, request, files);

            return ResponseEntity.ok(
                    ApiResponse.<AuctionDetailResponse>builder()
                            .success(true)
                            .code("200")
                            .message("Create auction successfully")
                            .data(data)
                            .build()
            );
        } catch (Exception ex) {
            return failure(ex);
        }
    }

    @PostMapping("/images")
    public ResponseEntity<ApiResponse<String>> uploadAuctionImage(
            @RequestParam("file") MultipartFile file,
            Authentication authentication
    ) {
        try {
            getCurrentUserId(authentication);

            String imageUrl = cloudinaryService.uploadAuctionImage(file);

            return ResponseEntity.ok(
                    ApiResponse.<String>builder()
                            .success(true)
                            .code("UPLOAD_AUCTION_IMAGE_SUCCESS")
                            .message("Upload auction image successfully")
                            .data(imageUrl)
                            .build()
            );
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(
                    ApiResponse.<String>builder()
                            .success(false)
                            .code("UPLOAD_AUCTION_IMAGE_FAILED")
                            .message(ex.getMessage())
                            .data(null)
                            .build()
            );
        }
    }

    private String getCurrentUserId(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new IllegalArgumentException("Unauthorized");
        }

        return authentication.getName();
    }

    private <T> ResponseEntity<ApiResponse<T>> failure(Exception ex) {
        String message = ex.getMessage() == null ? "Bad request" : ex.getMessage();

        if ("Unauthorized".equals(message)) {
            return ResponseEntity.status(401).body(
                    ApiResponse.<T>builder()
                            .success(false)
                            .code("401")
                            .message("Unauthorized")
                            .data(null)
                            .build()
            );
        }

        return ResponseEntity.badRequest().body(
                ApiResponse.<T>builder()
                        .success(false)
                        .code("400")
                        .message(message)
                        .data(null)
                        .build()
        );
    }
}