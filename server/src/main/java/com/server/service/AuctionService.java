package com.server.service;

import com.server.dto.request.auction.CreateAuctionRequest;
import com.server.dto.request.auction.UpdateAuctionRequest;
import com.server.dto.request.auction.PlaceBidRequest;
import com.server.dto.response.auction.AuctionDetailResponse;
import com.server.dto.response.auction.AuctionListResponse;
import com.server.dto.response.auction.BidHistoryResponse;
import com.server.dto.response.auction.PlaceBidResponse;
import com.server.entity.*;
import com.server.enums.AuctionStatus;
import com.server.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Auction service - handles all auction business logic
 * Manages bid processing with distributed locking to prevent race conditions
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AuctionService {

    private final AuctionRepository auctionRepository;
    private final BidRepository bidRepository;
    private final BidProductRepository bidProductRepository;
    private final UserRepository userRepository;
    private final AuctionCacheService auctionCacheService;
    private final CloudinaryService cloudinaryService;
    private final ImageRepository imageRepository;
    private final AuctionOrderService auctionOrderService;

    // Anti-sniping: extend auction by 10 seconds if bid placed in last 10 seconds
    private static final long ANTI_SNIPE_SECONDS = 10;
    private static final long ANTI_SNIPE_EXTEND_SECONDS = 10;

    /**
     * Get auction details by ID
     */
    @Transactional(readOnly = true)
    public AuctionDetailResponse getAuctionDetail(String auctionId) {
        Auction auction = auctionRepository.findById(auctionId)
                .orElseThrow(() -> new IllegalArgumentException("Auction not found: " + auctionId));

        int totalBids = (int) bidRepository.countByAuctionId(auctionId);

        return new AuctionDetailResponse(
                auction.getId(),
                auction.getProduct().getId(),
                auction.getProduct().getName(),
                getProductImageUrl(auction),
                auction.getCurrentPrice(),
                auction.getStartPrice(),
                auction.getMaxPrice(),
                auction.getStartTime(),
                auction.getEndTime(),
                auction.getLastBidTime(),
                auction.getInactivityLimitSeconds(),
                auction.getStatus(),
                auction.getWinner() != null ? auction.getWinner().getId() : null,
                auction.getWinner() != null ? auction.getWinner().getUsername() : null,
                totalBids
        );
    }

    /**
     * Get all auctions with pagination (status: Schedule and Open)
     */
    @Transactional(readOnly = true)
    public Page<AuctionListResponse> getVisibleAuctions(Pageable pageable) {
        List<AuctionStatus> statuses = List.of(
                AuctionStatus.OPEN,
                AuctionStatus.SCHEDULED
        );

        Page<Auction> list = auctionRepository.findVisibleAuctions(statuses, pageable);
        return list.map(this::mapToListResponse);
    }

    /**
     * Get all active auctions with pagination
     */
    @Transactional(readOnly = true)
    public Page<AuctionListResponse> getActiveAuctions(Pageable pageable) {
        Page<Auction> list = auctionRepository.findByStatus(AuctionStatus.OPEN, pageable);
        return list.map(this::mapToListResponse);
    }

    /**
     * Get auctions created by seller
     */
    @Transactional(readOnly = true)
    public Page<AuctionListResponse> getSellerAuctions(String sellerId, Pageable pageable) {
        return auctionRepository.findBySellerId(sellerId, pageable)
                .map(this::mapToListResponse);
    }

    /**
     * Get bid history for an auction
     */
    @Transactional(readOnly = true)
    public List<BidHistoryResponse> getBidHistory(String auctionId) {
        Auction auction = auctionRepository.findById(auctionId)
                .orElseThrow(() -> new IllegalArgumentException("Auction not found"));

        return bidRepository.findByAuctionIdOrderByCreatedAtDesc(auctionId)
                .stream()
                .map(bid -> new BidHistoryResponse(
                        bid.getId(),
                        bid.getUser().getId(),
                        bid.getUser().getUsername(),
                        bid.getAmount(),
                        toLocalDateTimeUtc(bid.getCreatedAt()),
                        auction.getWinner() != null &&
                                auction.getWinner().getId().equals(bid.getUser().getId())
                ))
                .collect(Collectors.toList());
    }

    /**
     * Create a new auction (seller feature)
     */
    @Transactional
    public AuctionDetailResponse createAuction(String sellerId, CreateAuctionRequest request) {
        validateCreateAuctionRequest(request, true);

        User seller = userRepository.findById(sellerId)
                .orElseThrow(() -> new IllegalArgumentException("Seller not found"));

        BidProduct bidProduct = new BidProduct();
        bidProduct.setName(request.bidProduct().name().trim());
        bidProduct.setStatus("ACTIVE");
        bidProduct.setUserId(seller);

        List<String> imageUrls = new ArrayList<>();

        if (request.bidProduct().imageUrls() != null) {
            imageUrls.addAll(request.bidProduct().imageUrls());
        }

        String legacyImageUrl = request.bidProduct().imageUrl();
        if (imageUrls.isEmpty() && legacyImageUrl != null && !legacyImageUrl.isBlank()) {
            imageUrls.add(legacyImageUrl);
        }

        List<Image> images = imageUrls.stream()
                .filter(url -> url != null && !url.isBlank())
                .map(String::trim)
                .distinct()
                .map(url -> {
                    Image image = new Image();
                    image.setUrl(url);
                    image.setDescription("Auction product image");
                    return image;
                })
                .collect(Collectors.toList());

        BidProduct savedBidProduct = bidProductRepository.save(bidProduct);

        if (!images.isEmpty()) {
            List<Image> savedImages = imageRepository.saveAll(images);
            savedBidProduct.setImages(savedImages);
            savedBidProduct = bidProductRepository.save(savedBidProduct);
        }

        Auction auction = buildAuction(seller, savedBidProduct, request);
        Auction saved = auctionRepository.save(auction);

        auctionCacheService.setCurrentPrice(saved.getId(), saved.getCurrentPrice());
        auctionCacheService.setLastBidTime(saved.getId(), saved.getLastBidTime());

        return getAuctionDetail(saved.getId());
    }

    /**
     * Create auction and upload local image files only during creation.
     * Best-effort cleanup: if DB save fails after upload, uploaded Cloudinary assets are deleted.
     */
    @Transactional
    public AuctionDetailResponse createAuctionWithImages(
            String sellerId,
            CreateAuctionRequest request,
            List<MultipartFile> files
    ) throws IOException {
        validateCreateAuctionRequest(request, false);

        User seller = userRepository.findById(sellerId)
                .orElseThrow(() -> new IllegalArgumentException("Seller not found"));

        List<CloudinaryService.UploadedImage> uploadedImages = new ArrayList<>();

        try {
            if (files != null && !files.isEmpty()) {
                for (MultipartFile file : files) {
                    if (file == null || file.isEmpty()) {
                        continue;
                    }

                    String contentType = file.getContentType();
                    if (contentType == null || !contentType.startsWith("image/")) {
                        throw new IllegalArgumentException("Only image files are allowed");
                    }

                    uploadedImages.add(cloudinaryService.uploadAuctionImageWithMeta(file));
                }
            }

            BidProduct bidProduct = new BidProduct();
            bidProduct.setName(request.bidProduct().name().trim());
            bidProduct.setStatus("ACTIVE");
            bidProduct.setUserId(seller);

            List<Image> images = uploadedImages.stream()
                    .map(meta -> {
                        Image image = new Image();
                        image.setUrl(meta.url());
                        image.setDescription("Auction product image");
                        return image;
                    })
                    .collect(Collectors.toList());

            BidProduct savedBidProduct = bidProductRepository.save(bidProduct);

            if (!images.isEmpty()) {
                List<Image> savedImages = imageRepository.saveAll(images);
                savedBidProduct.setImages(savedImages);
                savedBidProduct = bidProductRepository.save(savedBidProduct);
            }

            Auction auction = buildAuction(seller, savedBidProduct, request);
            Auction saved = auctionRepository.save(auction);

            auctionCacheService.setCurrentPrice(saved.getId(), saved.getCurrentPrice());
            auctionCacheService.setLastBidTime(saved.getId(), saved.getLastBidTime());

            return getAuctionDetail(saved.getId());

        } catch (Exception e) {
            for (CloudinaryService.UploadedImage uploaded : uploadedImages) {
                cloudinaryService.deleteByPublicId(uploaded.publicId());
            }

            throw e;
        }
    }


    /**
     * Get all auctions for admin management.
     */
    @Transactional(readOnly = true)
    public Page<AuctionListResponse> getAdminAuctions(String keyword, AuctionStatus status, Pageable pageable) {
        String normalizedKeyword = keyword == null || keyword.isBlank() ? null : keyword.trim();
        return auctionRepository.findAdminAuctions(normalizedKeyword, status, pageable)
                .map(this::mapToListResponse);
    }

    /**
     * Update auction information by admin.
     * This method does not delete bid history or auction orders.
     */
    @Transactional
    public AuctionDetailResponse updateAuctionByAdmin(String auctionId, UpdateAuctionRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("Auction update request is required");
        }

        Auction auction = auctionRepository.findById(auctionId)
                .orElseThrow(() -> new IllegalArgumentException("Auction not found: " + auctionId));

        long totalBids = bidRepository.countByAuctionId(auctionId);

        if (request.bidProduct() != null) {
            updateBidProductForAdmin(auction.getProduct(), request.bidProduct());
        }

        if (request.startPrice() != null) {
            if (request.startPrice() <= 0) {
                throw new IllegalArgumentException("Start price must be greater than 0");
            }

            if (totalBids > 0 && request.startPrice() > auction.getCurrentPrice()) {
                throw new IllegalArgumentException("Cannot set start price greater than current price after bids exist");
            }

            auction.setStartPrice(request.startPrice());
            if (totalBids == 0) {
                auction.setCurrentPrice(request.startPrice());
            }
        }

        Double effectiveStartPrice = auction.getStartPrice();
        Double effectiveCurrentPrice = auction.getCurrentPrice();

        if (request.maxPrice() != null) {
            double minAllowedMaxPrice = Math.max(effectiveStartPrice, effectiveCurrentPrice);
            if (request.maxPrice() < minAllowedMaxPrice) {
                throw new IllegalArgumentException("Max price must be greater than or equal to current/start price");
            }
            auction.setMaxPrice(request.maxPrice());
        }

        LocalDateTime nextStartTime = request.startTime() != null ? request.startTime() : auction.getStartTime();
        LocalDateTime nextEndTime = request.endTime() != null ? request.endTime() : auction.getEndTime();

        if (nextEndTime != null && !nextStartTime.isBefore(nextEndTime)) {
            throw new IllegalArgumentException("Start time must be before end time");
        }

        if (request.startTime() != null) {
            auction.setStartTime(request.startTime());
            if (totalBids == 0) {
                auction.setLastBidTime(request.startTime());
            }
        }

        if (request.endTime() != null) {
            auction.setEndTime(request.endTime());
        }

        if (request.inactivityLimitSeconds() != null) {
            if (request.inactivityLimitSeconds() < 120) {
                throw new IllegalArgumentException("Inactivity limit must be at least 120 seconds");
            }
            auction.setInactivityLimitSeconds(request.inactivityLimitSeconds());
        }

        if (request.status() != null) {
            auction.setStatus(request.status());
        }

        Auction saved = auctionRepository.save(auction);
        syncAuctionCacheAfterAdminChange(saved);

        return getAuctionDetail(saved.getId());
    }

    /**
     * Soft delete auction by admin.
     * We use CANCELLED instead of hard delete to keep bids/orders/history safe.
     */
    @Transactional
    public void deleteAuctionByAdmin(String auctionId) {
        Auction auction = auctionRepository.findById(auctionId)
                .orElseThrow(() -> new IllegalArgumentException("Auction not found: " + auctionId));

        auction.setStatus(AuctionStatus.CANCELLED);
        auctionRepository.save(auction);
        auctionCacheService.invalidateAuctionCache(auctionId);
    }

    private void updateBidProductForAdmin(BidProduct bidProduct, UpdateAuctionRequest.BidProductRequest request) {
        if (bidProduct == null) {
            throw new IllegalArgumentException("Bid product not found");
        }

        if (request.name() != null) {
            if (request.name().isBlank()) {
                throw new IllegalArgumentException("Bid product name is required");
            }
            bidProduct.setName(request.name().trim());
        }

        boolean hasImageUpdate = request.imageUrl() != null || request.imageUrls() != null;
        if (hasImageUpdate) {
            List<String> urls = new ArrayList<>();

            if (request.imageUrls() != null) {
                urls.addAll(request.imageUrls());
            }

            if (urls.isEmpty() && request.imageUrl() != null && !request.imageUrl().isBlank()) {
                urls.add(request.imageUrl());
            }

            List<Image> images = urls.stream()
                    .filter(url -> url != null && !url.isBlank())
                    .map(String::trim)
                    .distinct()
                    .map(url -> {
                        Image image = new Image();
                        image.setUrl(url);
                        image.setDescription("Auction product image");
                        return image;
                    })
                    .collect(Collectors.toList());

            List<Image> savedImages = images.isEmpty()
                    ? new ArrayList<>()
                    : imageRepository.saveAll(images);

            bidProduct.setImages(savedImages);
        }

        bidProductRepository.save(bidProduct);
    }

    private void syncAuctionCacheAfterAdminChange(Auction auction) {
        if (auction.getStatus() == AuctionStatus.CANCELLED || auction.getStatus() == AuctionStatus.ENDED) {
            auctionCacheService.invalidateAuctionCache(auction.getId());
            return;
        }

        if (auction.getCurrentPrice() != null) {
            auctionCacheService.setCurrentPrice(auction.getId(), auction.getCurrentPrice());
        }

        if (auction.getLastBidTime() != null) {
            auctionCacheService.setLastBidTime(auction.getId(), auction.getLastBidTime());
        }
    }

    /**
     * Place a bid on an auction - CONCURRENCY CRITICAL
     * Uses distributed locking to prevent race conditions
     */
    @Transactional
    public PlaceBidResponse placeBid(String auctionId, String userId, PlaceBidRequest request) {

        // Validate bid amount
        if (request.amount() <= 0) {
            throw new IllegalArgumentException("Bid amount must be greater than 0");
        }

        // Try to acquire distributed lock
        boolean lockAcquired = auctionCacheService.acquireLock(auctionId);
        if (!lockAcquired) {
            throw new IllegalStateException("Auction is currently processing another bid. Please try again.");
        }

        try {
            // Re-fetch auction within lock to get fresh data
            Auction auction = auctionRepository.findById(auctionId)
                    .orElseThrow(() -> new IllegalArgumentException("Auction not found"));

            // Validate auction status
            if (!auction.isActive()) {
                throw new IllegalArgumentException("Auction is not currently accepting bids");
            }

            // Validate bid amount > current price
            if (request.amount() <= auction.getCurrentPrice()) {
                throw new IllegalArgumentException(
                        "Bid must be greater than current price: " + auction.getCurrentPrice()
                );
            }

            // Validate user exists
            User bidder = userRepository.findById(userId)
                    .orElseThrow(() -> new IllegalArgumentException("User not found"));

            // Create bid
            Bid bid = new Bid();
            bid.setAuction(auction);
            bid.setUser(bidder);
            bid.setAmount(request.amount());

            Bid savedBid = bidRepository.save(bid);

            // Update auction
            auction.setCurrentPrice(request.amount());
            auction.setLastBidTime(LocalDateTime.now());

            // Check if bid >= maxPrice (buy now condition)
            if (auction.getMaxPrice() != null && request.amount() >= auction.getMaxPrice()) {
                auction.setStatus(AuctionStatus.ENDED);
                auction.setWinner(bidder);
                log.info("Auction {} ended: max price reached", auctionId);
            } else {
                // Anti-sniping: if bid within last 10s before endTime, extend by 10s
                if (auction.getEndTime() != null) {
                    LocalDateTime now = LocalDateTime.now();
                    long secondsUntilEnd = java.time.temporal.ChronoUnit.SECONDS
                            .between(now, auction.getEndTime());

                    if (secondsUntilEnd >= 0 && secondsUntilEnd <= ANTI_SNIPE_SECONDS) {
                        auction.setEndTime(now.plusSeconds(ANTI_SNIPE_EXTEND_SECONDS));
                        log.info("Auction {} extended due to anti-sniping", auctionId);
                    }
                }

                auction.setWinner(bidder); // Update to current highest bidder
            }

            auctionRepository.save(auction);

            if (auction.getStatus() == AuctionStatus.ENDED && auction.getWinner() != null) {
                auctionOrderService.createOrderForWinner(auction);
            }

            // Update cache
            auctionCacheService.setCurrentPrice(auctionId, request.amount());
            auctionCacheService.setLastBidTime(auctionId, LocalDateTime.now());

            return new PlaceBidResponse(
                    auctionId,
                    savedBid.getId(),
                    request.amount(),
                    "Bid placed successfully"
            );

        } finally {
            // Always release lock
            auctionCacheService.releaseLock(auctionId);
        }
    }

    /**
     * Auto-open auctions that have reached their start time
     * Called by scheduler
     */
    @Transactional
    public void openScheduledAuctions() {
        LocalDateTime now = LocalDateTime.now();
        List<Auction> scheduledAuctions = auctionRepository.findScheduledAuctionsToOpen(now);

        for (Auction auction : scheduledAuctions) {
            auction.setStatus(AuctionStatus.OPEN);
            auctionRepository.save(auction);
            log.info("Auction {} opened", auction.getId());
        }
    }

    @Transactional
    public void endExpiredAuctions() {
        LocalDateTime now = LocalDateTime.now();
        List<Auction> expiredAuctions = auctionRepository.findAuctionsToEnd(now);

        for (Auction auction : expiredAuctions) {

            long totalBids = bidRepository.countByAuctionId(auction.getId());

            long minutesSinceStart = java.time.temporal.ChronoUnit.MINUTES
                    .between(auction.getStartTime(), now);

            //  CASE 1: Không có bid → CANCEL
            if (totalBids == 0) {
                if (minutesSinceStart >= 15) {
                    auction.setStatus(AuctionStatus.CANCELLED);
                    auctionRepository.save(auction);

                    auctionCacheService.invalidateAuctionCache(auction.getId());

                    log.info("Auction {} cancelled (no bids after 15 minutes)", auction.getId());
                }
                continue;
            }

            // CASE 2: Có bid → check end bình thường
            if (!auction.shouldEndNow(now)) {
                continue;
            }

            // Determine winner
            bidRepository.findHighestBidForAuction(auction.getId())
                    .ifPresent(highestBid -> auction.setWinner(highestBid.getUser()));

            auction.setStatus(AuctionStatus.ENDED);
            auctionRepository.save(auction);

            if (auction.getWinner() != null) {
                auctionOrderService.createOrderForWinner(auction);
            }

            auctionCacheService.invalidateAuctionCache(auction.getId());

            log.info("Auction {} ended. Winner: {}",
                    auction.getId(),
                    auction.getWinner() != null ? auction.getWinner().getUsername() : "No bids");
        }
    }

    /**
     * Map auction to list response DTO
     */
    private AuctionListResponse mapToListResponse(Auction auction) {
        long totalBids = bidRepository.countByAuctionId(auction.getId());

        String imageUrl = null;
        if (auction.getProduct().getImages() != null && !auction.getProduct().getImages().isEmpty()) {
            imageUrl = auction.getProduct().getImages().get(0).getUrl();
        }

        return new AuctionListResponse(
                auction.getId(),
                auction.getProduct().getId(),
                auction.getProduct().getName(),
                imageUrl,
                auction.getCurrentPrice(),
                auction.getStartPrice(),
                auction.getEndTime(),
                auction.getStatus(),
                (int) totalBids
        );
    }

    private String getProductImageUrl(Auction auction) {
        if (auction.getProduct().getImages() == null || auction.getProduct().getImages().isEmpty()) {
            return null;
        }

        return auction.getProduct().getImages().get(0).getUrl();
    }

    private LocalDateTime toLocalDateTimeUtc(Instant instant) {
        return instant == null ? null : LocalDateTime.ofInstant(instant, ZoneOffset.UTC);
    }

    private void validateCreateAuctionRequest(CreateAuctionRequest request, boolean requireImageUrl) {
        if (request == null) {
            throw new IllegalArgumentException("Auction request is required");
        }

        if (request.bidProduct() == null) {
            throw new IllegalArgumentException("Bid product is required");
        }

        if (request.bidProduct().name() == null || request.bidProduct().name().isBlank()) {
            throw new IllegalArgumentException("Bid product name is required");
        }

        if (request.startPrice() == null || request.startPrice() <= 0) {
            throw new IllegalArgumentException("Start price must be greater than 0");
        }

        if (request.maxPrice() != null && request.maxPrice() < request.startPrice()) {
            throw new IllegalArgumentException("Max price must be >= start price");
        }

        if (request.startTime() == null) {
            throw new IllegalArgumentException("Start time is required");
        }

        if (request.endTime() != null && !request.startTime().isBefore(request.endTime())) {
            throw new IllegalArgumentException("Start time must be before end time");
        }

        if (request.inactivityLimitSeconds() != null && request.inactivityLimitSeconds() < 30) {
            throw new IllegalArgumentException("Inactivity limit must be at least 30 seconds");
        }

        if (requireImageUrl) {
            boolean hasImageUrl = request.bidProduct().imageUrl() != null
                    && !request.bidProduct().imageUrl().isBlank();

            boolean hasImageUrls = request.bidProduct().imageUrls() != null
                    && request.bidProduct().imageUrls()
                    .stream()
                    .anyMatch(url -> url != null && !url.isBlank());

            if (!hasImageUrl && !hasImageUrls) {
                throw new IllegalArgumentException("At least one product image is required");
            }
        }
    }

    private Auction buildAuction(User seller, BidProduct bidProduct, CreateAuctionRequest request) {
        Auction auction = new Auction();

        auction.setProduct(bidProduct);
        auction.setSeller(seller);
        auction.setStartPrice(request.startPrice());
        auction.setCurrentPrice(request.startPrice());
        auction.setMaxPrice(request.maxPrice());
        auction.setStartTime(request.startTime());
        auction.setEndTime(request.endTime());
        auction.setLastBidTime(request.startTime());
        auction.setInactivityLimitSeconds(
                request.inactivityLimitSeconds() != null
                        ? request.inactivityLimitSeconds()
                        : 120
        );

        LocalDateTime now = LocalDateTime.now();

        if (now.isBefore(request.startTime())) {
            auction.setStatus(AuctionStatus.SCHEDULED);
        } else {
            auction.setStatus(AuctionStatus.OPEN);
        }

        return auction;
    }
}
