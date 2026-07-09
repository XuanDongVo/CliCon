package com.server.repository;

import com.server.entity.BidProduct;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BidProductRepository extends JpaRepository<BidProduct, String> {
}
