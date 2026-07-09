package com.server.repository;

import com.server.entity.SellerApprovalRequest;
import com.server.enums.SellerApprovalStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SellerApprovalRequestRepository extends JpaRepository<SellerApprovalRequest, String> {

    Optional<SellerApprovalRequest> findByUserId(String userId);

    boolean existsByUserId(String userId);

    List<SellerApprovalRequest> findByStatusOrderByCreatedAtDesc(SellerApprovalStatus status);

    List<SellerApprovalRequest> findAllByOrderByCreatedAtDesc();
}