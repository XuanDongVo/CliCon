package com.server.repository;

import com.server.entity.Product;
import com.server.enums.ProductStatus;
import org.jspecify.annotations.NullMarked;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.query.Param;

import java.util.List;


public interface ProductRepository extends JpaRepository<Product, String>, JpaSpecificationExecutor<Product> {
    @NullMarked
    Page<Product> findAllByStatus(Pageable pageable, ProductStatus status);

    @Query("SELECT p FROM Product p WHERE " +
            "(LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
            "AND p.status = :status")
    Page<Product> searchProductsWithStatus(
            @Param("keyword") String keyword,
            @Param("status") ProductStatus status,
            Pageable pageable
    );

    List<Product> findByIdIn(List<String> ids);

    @Modifying
    @Query("update Product p set p.quantity = p.quantity - :quantity where p.id = :productId and p.quantity >= :quantity")
    int decreaseStock(@Param("productId") String productId, @Param("quantity") int quantity);

    @Query("select p.quantity from Product p where p.id = :productId")
    Integer findQuantityById(@Param("productId") String productId);

    List<Product> findTop10ByOrderByTotalSoldDesc();

    List<Product> findTop10ByOrderByCreatedAtDesc();

    List<Product> findTop10ByOrderByViewCountDesc();


}
