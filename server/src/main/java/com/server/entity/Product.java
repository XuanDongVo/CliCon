package com.server.entity;

import com.server.enums.ProductStatus;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;

import java.util.List;

@Entity
@Data
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
@EqualsAndHashCode(callSuper = false)
@Builder
@AllArgsConstructor
public class Product extends BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    String id;

    String name;
    int rating;
    String size;
    String material;
    int quantity;
    double price;
    int totalSold;
    int viewCount;

    @OneToMany(cascade = CascadeType.ALL)
    @JoinColumn(name = "product_id")
    @OrderBy("id ASC")
    List<Image> images;

    @ManyToOne
    @JoinColumn(name = "category_id")
    Category category;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    ProductStatus status = ProductStatus.ACTIVE;

    String shopId;
}