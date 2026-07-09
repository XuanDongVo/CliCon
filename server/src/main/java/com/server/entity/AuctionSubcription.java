package com.server.entity;


import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
@Table(
    uniqueConstraints = {
        @UniqueConstraint(columnNames = {"auctionId", "userId"})
    },
    indexes = {
        @Index(name = "idx_auction_sub_auction_active", columnList = "auctionId,active"),
        @Index(name = "idx_auction_sub_user_active", columnList = "userId,active")
    }
)
public class AuctionSubcription extends BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false)
    private String auctionId;

    @Column(nullable = false, length = 255)
    private String email;

    @Column(nullable = false)
    private String userId;

    private boolean active = true;
}
