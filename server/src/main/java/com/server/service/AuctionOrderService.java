package com.server.service;

import com.server.dto.response.auction.AuctionOrderPaymentResponse;
import com.server.dto.response.auction.AuctionOrderResponse;
import com.server.dto.request.auction.AuctionOrderPaymentRequest;
import com.server.dto.response.order.OrderPreviewResponse;
import com.server.entity.Address;
import com.server.entity.Auction;
import com.server.entity.AuctionOrder;
import com.server.entity.Bid;
import com.server.enums.AuctionOrderStatus;
import com.server.enums.AuctionPaymentStatus;
import com.server.repository.AuctionOrderRepository;
import com.server.repository.AuctionRepository;
import com.server.repository.BidRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuctionOrderService {
    private static final long PAYMENT_DEADLINE_HOURS = 1;

    private final AuctionOrderRepository auctionOrderRepository;
    private final AuctionRepository auctionRepository;
    private final BidRepository bidRepository;
    private final VnpayService vnpayService;
    private final EmailService emailService;
    private final GHNService ghnService;

    @Transactional
    public void createOrderForWinner(Auction auction) {
        if (auction == null || auction.getWinner() == null || auction.getSeller() == null) {
            return;
        }

        if (auctionOrderRepository.findByAuction_Id(auction.getId()).isPresent()) {
            return;
        }

        AuctionOrder order = new AuctionOrder();
        order.setAuction(auction);
        order.setWinner(auction.getWinner());
        order.setSeller(auction.getSeller());

        double winningAmount = auction.getCurrentPrice() == null ? 0.0 : auction.getCurrentPrice();
        order.setWinningAmount(winningAmount);
        order.setSubtotal(winningAmount);
        order.setShippingFee(0.0);
        order.setTax(0.0);
        order.setTotalAmount(winningAmount);

        order.setPaymentMethod("VNPAY");
        order.setPaymentStatus(AuctionPaymentStatus.UNPAID);
        order.setOrderStatus(AuctionOrderStatus.PENDING_PAYMENT);
        order.setPaymentDeadlineAt(LocalDateTime.now().plusHours(PAYMENT_DEADLINE_HOURS));

        AuctionOrder saved = auctionOrderRepository.save(order);
        try {
            emailService.sendAuctionWinnerPaymentNotice(saved);
        } catch (Exception ex) {
            log.error("Failed to send winner payment email for auction order {}", saved.getId(), ex);
        }
    }

    @Transactional(readOnly = true)
    public Page<AuctionOrderResponse> getWinnerOrders(String winnerId, Pageable pageable) {
        return auctionOrderRepository
                .findByWinner_IdOrderByCreatedAtDesc(winnerId, pageable)
                .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public Page<AuctionOrderResponse> getSellerOrders(String sellerId, Pageable pageable) {
        return auctionOrderRepository
                .findBySeller_IdOrderByCreatedAtDesc(sellerId, pageable)
                .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public AuctionOrderResponse getWinnerOrderById(String orderId, String winnerId) {
        AuctionOrder order = auctionOrderRepository.findByIdAndWinner_Id(orderId, winnerId)
                .orElseThrow(() -> new IllegalArgumentException("Auction order not found"));
        return toResponse(order);
    }

    @Transactional
    public AuctionOrderPaymentResponse createPaymentUrl(String orderId, String winnerId, String clientIp, AuctionOrderPaymentRequest request) {
        AuctionOrder order = auctionOrderRepository.findByIdAndWinner_Id(orderId, winnerId)
                .orElseThrow(() -> new IllegalArgumentException("Auction order not found"));

        if (order.getOrderStatus() != AuctionOrderStatus.PENDING_PAYMENT
                || order.getPaymentStatus() != AuctionPaymentStatus.UNPAID) {
            throw new IllegalArgumentException("Auction order is not available for payment");
        }

        if (order.getPaymentDeadlineAt() != null && LocalDateTime.now().isAfter(order.getPaymentDeadlineAt())) {
            markOrderExpired(order);
            throw new IllegalArgumentException("Payment deadline has expired");
        }

        if (request == null
                || request.recipientName() == null || request.recipientName().isBlank()
                || request.recipientEmail() == null || request.recipientEmail().isBlank()
                || request.recipientPhone() == null || request.recipientPhone().isBlank()
                || request.shippingProvince() == null || request.shippingProvince().isBlank()
                || request.shippingDistrict() == null || request.shippingDistrict().isBlank()
                || request.shippingWard() == null || request.shippingWard().isBlank()) {
            throw new IllegalArgumentException("Shipping information is required");
        }

        PricingResult pricingResult = calculatePricing(order, request);

        order.setRecipientName(request.recipientName().trim());
        order.setRecipientEmail(request.recipientEmail().trim());
        order.setRecipientPhone(request.recipientPhone().trim());
        order.setShippingProvince(request.shippingProvince().trim());
        order.setShippingDistrict(request.shippingDistrict().trim());
        order.setShippingWard(request.shippingWard().trim());
        order.setShippingDetailAddress(request.shippingDetailAddress() == null ? null : request.shippingDetailAddress().trim());
        order.setSubtotal(pricingResult.subtotal());
        order.setShippingFee(pricingResult.shipping());
        order.setTax(pricingResult.tax());
        order.setTotalAmount(pricingResult.total());

        order.setVnpTxnRef(generateAuctionTxnRef());
        AuctionOrder saved = auctionOrderRepository.saveAndFlush(order);
        String paymentUrl = vnpayService.createPaymentUrl(saved, clientIp);

        return new AuctionOrderPaymentResponse(
                saved.getId(),
                saved.getOrderStatus().name(),
                saved.getPaymentMethod(),
                paymentUrl
        );
    }

    @Transactional(readOnly = true)
    public OrderPreviewResponse previewPayment(String orderId, String winnerId, AuctionOrderPaymentRequest request) {
        AuctionOrder order = auctionOrderRepository.findByIdAndWinner_Id(orderId, winnerId)
                .orElseThrow(() -> new IllegalArgumentException("Auction order not found"));

        if (order.getOrderStatus() != AuctionOrderStatus.PENDING_PAYMENT
                || order.getPaymentStatus() != AuctionPaymentStatus.UNPAID) {
            throw new IllegalArgumentException("Auction order is not available for payment");
        }

        if (order.getPaymentDeadlineAt() != null && LocalDateTime.now().isAfter(order.getPaymentDeadlineAt())) {
            throw new IllegalArgumentException("Payment deadline has expired");
        }

        PricingResult pricingResult = calculatePricing(order, request);
        return new OrderPreviewResponse(
                List.of(),
                pricingResult.subtotal(),
                pricingResult.shipping(),
                pricingResult.tax(),
                pricingResult.total()
        );
    }

    @Transactional
    public void handlePaymentSuccess(AuctionOrder order, String transactionNo, String bankCode, String responseCode, String transactionStatus, String payDate) {
        order.setVnpTransactionNo(transactionNo);
        order.setVnpBankCode(bankCode);
        order.setVnpResponseCode(responseCode);
        order.setVnpTransactionStatus(transactionStatus);
        order.setVnpPayDate(payDate);

        order.setPaymentStatus(AuctionPaymentStatus.PAID);
        order.setOrderStatus(AuctionOrderStatus.PLACED);
        order.setPaidAt(LocalDateTime.now());
        auctionOrderRepository.save(order);
    }

    @Transactional
    public void handlePaymentFailure(AuctionOrder order, String transactionNo, String bankCode, String responseCode, String transactionStatus, String payDate) {
        order.setVnpTransactionNo(transactionNo);
        order.setVnpBankCode(bankCode);
        order.setVnpResponseCode(responseCode);
        order.setVnpTransactionStatus(transactionStatus);
        order.setVnpPayDate(payDate);

        order.setPaymentStatus(AuctionPaymentStatus.FAILED);
        order.setOrderStatus(AuctionOrderStatus.PAYMENT_FAILED);
        auctionOrderRepository.save(order);
    }

    @Transactional
    public int expireOverdueOrders() {
        List<AuctionOrder> overdueOrders = auctionOrderRepository.findOverdueOrders(
                AuctionPaymentStatus.UNPAID,
                AuctionOrderStatus.PENDING_PAYMENT,
                LocalDateTime.now()
        );

        for (AuctionOrder order : overdueOrders) {
            reassignOrExpireOrder(order);
        }

        return overdueOrders.size();
    }

    @Transactional(readOnly = true)
    public AuctionOrder findByTxnRef(String txnRef) {
        return auctionOrderRepository.findByVnpTxnRef(txnRef).orElse(null);
    }

    private void markOrderExpired(AuctionOrder order) {
        order.setOrderStatus(AuctionOrderStatus.EXPIRED);
        order.setPaymentStatus(AuctionPaymentStatus.EXPIRED);
        order.setExpiredAt(LocalDateTime.now());
        order.setCancelReason("Payment not completed within 1 hour");
        auctionOrderRepository.save(order);
    }

    @Transactional
    public void reassignOrExpireOrder(AuctionOrder order) {
        if (order == null || order.getAuction() == null || order.getWinner() == null) {
            return;
        }

        Auction auction = order.getAuction();
        String previousWinnerId = order.getWinner().getId();

        try {
            emailService.sendAuctionPaymentExpiredNotice(order);
        } catch (Exception ex) {
            log.error("Failed to send payment expired email for auction order {}", order.getId(), ex);
        }

        Bid nextEligibleBid = bidRepository.findByAuctionIdOrderByAmountDesc(auction.getId())
                .stream()
                .filter(bid -> bid.getUser() != null)
                .filter(bid -> !previousWinnerId.equals(bid.getUser().getId()))
                .findFirst()
                .orElse(null);

        if (nextEligibleBid == null) {
            markOrderExpired(order);

            auction.setWinner(null);
            auctionRepository.save(auction);

            try {
                emailService.sendAuctionUnsoldNotice(auction);
            } catch (Exception ex) {
                log.error("Failed to send unsold auction notice for auction {}", auction.getId(), ex);
            }

            log.info("Auction order {} expired and auction {} ended unsold", order.getId(), auction.getId());
            return;
        }

        order.setWinner(nextEligibleBid.getUser());
        order.setWinningAmount(nextEligibleBid.getAmount());
        order.setSubtotal(nextEligibleBid.getAmount());
        order.setShippingFee(0.0);
        order.setTax(0.0);
        order.setTotalAmount(nextEligibleBid.getAmount());
        order.setPaymentMethod("VNPAY");
        order.setPaymentStatus(AuctionPaymentStatus.UNPAID);
        order.setOrderStatus(AuctionOrderStatus.PENDING_PAYMENT);
        order.setPaymentDeadlineAt(LocalDateTime.now().plusHours(PAYMENT_DEADLINE_HOURS));
        order.setPaidAt(null);
        order.setExpiredAt(null);
        order.setCancelReason(null);
        order.setVnpTxnRef(generateAuctionTxnRef());
        order.setVnpTransactionNo(null);
        order.setVnpBankCode(null);
        order.setVnpResponseCode(null);
        order.setVnpTransactionStatus(null);
        order.setVnpPayDate(null);

        AuctionOrder reassigned = auctionOrderRepository.saveAndFlush(order);

        try {
            emailService.sendAuctionWinnerPaymentNotice(reassigned);
        } catch (Exception ex) {
            log.error("Failed to send winner payment email for reassigned auction order {}", reassigned.getId(), ex);
        }

        log.info("Auction order {} reassigned to next bidder {}", reassigned.getId(), nextEligibleBid.getUser().getUsername());
    }

    private AuctionOrderResponse toResponse(AuctionOrder order) {
        String bidProductImage = null;
        if (order.getAuction().getProduct().getImages() != null && !order.getAuction().getProduct().getImages().isEmpty()) {
            bidProductImage = order.getAuction().getProduct().getImages().get(0).getUrl();
        }

        boolean canPay = order.getOrderStatus() == AuctionOrderStatus.PENDING_PAYMENT
                && order.getPaymentStatus() == AuctionPaymentStatus.UNPAID
                && order.getPaymentDeadlineAt() != null
                && LocalDateTime.now().isBefore(order.getPaymentDeadlineAt());

        return new AuctionOrderResponse(
                order.getId(),
                order.getAuction().getId(),
                order.getAuction().getProduct().getId(),
                order.getAuction().getProduct().getName(),
                bidProductImage,
                order.getWinningAmount(),
                order.getTotalAmount(),
                order.getPaymentMethod(),
                order.getRecipientName(),
                order.getRecipientEmail(),
                order.getRecipientPhone(),
                order.getShippingProvince(),
                order.getShippingDistrict(),
                order.getShippingWard(),
                order.getShippingDetailAddress(),
                order.getPaymentStatus(),
                order.getOrderStatus(),
                order.getPaymentDeadlineAt(),
                order.getPaidAt(),
                order.getExpiredAt(),
                order.getWinner().getId(),
                order.getWinner().getUsername(),
                order.getSeller().getId(),
                order.getSeller().getUsername(),
                order.getCreatedAt(),
                canPay
        );
    }

    private String generateAuctionTxnRef() {
        return "AUC" + UUID.randomUUID().toString().replace("-", "").substring(0, 18);
    }

    private PricingResult calculatePricing(AuctionOrder order, AuctionOrderPaymentRequest request) {
            if (request == null
                || request.recipientEmail() == null || request.recipientEmail().isBlank()
                || request.shippingProvince() == null || request.shippingProvince().isBlank()
                || request.shippingDistrict() == null || request.shippingDistrict().isBlank()
                || request.shippingWard() == null || request.shippingWard().isBlank()) {
            throw new IllegalArgumentException("Shipping information is required");
        }

        Address address = Address.builder()
                .province(request.shippingProvince().trim())
                .district(request.shippingDistrict().trim())
                .ward(request.shippingWard().trim())
                .build();

        double shipping = ghnService.calculateFee(address);
        if (shipping <= 0) {
            throw new IllegalArgumentException("Unable to calculate shipping fee");
        }

        double subtotal = order.getWinningAmount() == null ? 0.0 : order.getWinningAmount();
        double tax = Math.round(subtotal * 0.1 * 100.0) / 100.0;
        double total = subtotal + shipping + tax;
        return new PricingResult(subtotal, shipping, tax, total);
    }

    private record PricingResult(double subtotal, double shipping, double tax, double total) {
    }
}