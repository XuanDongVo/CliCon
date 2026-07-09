package com.server.entity;

import com.server.enums.ComplaintPriority;
import com.server.enums.ComplaintStatus;
import com.server.enums.ComplaintTargetType;
import com.server.enums.ComplaintType;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.experimental.FieldDefaults;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "complaints", indexes = {
        @Index(name = "idx_complaint_user_id", columnList = "user_id"),
        @Index(name = "idx_complaint_status", columnList = "status"),
        @Index(name = "idx_complaint_target_type", columnList = "target_type")
})
@Data
@NoArgsConstructor
@EqualsAndHashCode(callSuper = false)
@FieldDefaults(level = AccessLevel.PRIVATE)
public class Complaint extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    User user;

    @Enumerated(EnumType.STRING)
    @Column(name = "target_type", nullable = false, length = 30)
    ComplaintTargetType targetType;

    @Enumerated(EnumType.STRING)
    @Column(name = "complaint_type", nullable = false, length = 50)
    ComplaintType complaintType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    ComplaintPriority priority = ComplaintPriority.NORMAL;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    ComplaintStatus status = ComplaintStatus.PENDING;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id")
    Order order;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "auction_order_id")
    AuctionOrder auctionOrder;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "auction_id")
    Auction auction;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id")
    Product product;

    @Column(nullable = false, length = 255)
    String title;

    @Column(nullable = false, length = 4000)
    String content;

    @Column(length = 255)
    String contactEmail;

    @Column(length = 30)
    String contactPhone;

    @Column(length = 4000)
    String adminReply;

    @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true)
    @JoinColumn(name = "complaint_id")
    List<Image> attachments = new ArrayList<>();
}