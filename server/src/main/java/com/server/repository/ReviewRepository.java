package com.server.repository;

import com.server.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review,String> {
    List<Review> findAllByProductId(String productId);
}
