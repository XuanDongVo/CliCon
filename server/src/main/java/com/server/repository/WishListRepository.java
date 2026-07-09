package com.server.repository;

import com.server.entity.WishList;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WishListRepository extends JpaRepository<WishList, String> {

	@EntityGraph(attributePaths = {"product", "product.images"})
	List<WishList> findByUser_IdOrderByCreatedAtDesc(String userId);

	long countByUser_Id(String userId);

	Optional<WishList> findByUser_IdAndProduct_Id(String userId, String productId);

	boolean existsByUser_IdAndProduct_Id(String userId, String productId);

	void deleteByUser_IdAndProduct_Id(String userId, String productId);
}
