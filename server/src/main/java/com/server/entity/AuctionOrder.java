package com.server.entity;

import com.server.enums.AuctionOrderStatus;
import com.server.enums.AuctionPaymentStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;

@Entity
@Table(name = "auction_orders")
@Data
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class AuctionOrder extends BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "auction_id", nullable = false, unique = true)
    Auction auction;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "winner_id", nullable = false)
    User winner;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "seller_id", nullable = false)
    User seller;

    Double winningAmount;

    Double subtotal;

    Double shippingFee;

    Double tax;

    Double totalAmount;

    String paymentMethod;

    String recipientName;

    String recipientEmail;

    String recipientPhone;

    String shippingProvince;

    String shippingDistrict;

    String shippingWard;

    String shippingDetailAddress;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    AuctionPaymentStatus paymentStatus;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    AuctionOrderStatus orderStatus;

    LocalDateTime paymentDeadlineAt;

    LocalDateTime paidAt;

    LocalDateTime expiredAt;

    String cancelReason;

    @Column(unique = true)
    String vnpTxnRef;

    String vnpTransactionNo;

    String vnpBankCode;

    String vnpResponseCode;

    String vnpTransactionStatus;

    String vnpPayDate;
}