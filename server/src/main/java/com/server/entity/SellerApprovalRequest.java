package com.server.entity;

import com.server.enums.SellerApprovalStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "seller_approval_requests")
public class SellerApprovalRequest extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(nullable = false, length = 1000)
    private String businessLicenseUrl;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private SellerApprovalStatus status = SellerApprovalStatus.PENDING;

    @Column(length = 1000)
    private String adminNote;
}