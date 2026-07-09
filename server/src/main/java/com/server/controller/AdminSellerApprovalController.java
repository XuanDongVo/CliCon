package com.server.controller;

import com.server.dto.response.ApiResponse;
import com.server.dto.response.SellerApprovalResponse;
import com.server.entity.Role;
import com.server.entity.SellerApprovalRequest;
import com.server.entity.UserRole;
import com.server.enums.SellerApprovalStatus;
import com.server.exception.AppException;
import com.server.exception.ErrorCode;
import com.server.repository.RoleRepository;
import com.server.repository.SellerApprovalRequestRepository;
import com.server.repository.UserRoleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/v1/admin/seller-approvals")
@RequiredArgsConstructor
public class AdminSellerApprovalController {

    private final SellerApprovalRequestRepository sellerApprovalRequestRepository;
    private final RoleRepository roleRepository;
    private final UserRoleRepository userRoleRepository;

    @GetMapping
    public ApiResponse<List<SellerApprovalResponse>> getSellerApprovalRequests(
            @RequestParam(required = false) SellerApprovalStatus status
    ) {
        List<SellerApprovalRequest> requests;

        if (status != null) {
            requests = sellerApprovalRequestRepository.findByStatusOrderByCreatedAtDesc(status);
        } else {
            requests = sellerApprovalRequestRepository.findAllByOrderByCreatedAtDesc();
        }

        List<SellerApprovalResponse> response = requests.stream()
                .map(this::toResponse)
                .toList();

        return ApiResponse.<List<SellerApprovalResponse>>builder()
                .success(true)
                .code("GET_SELLER_APPROVALS_SUCCESS")
                .message("Get seller approval requests successfully")
                .data(response)
                .build();
    }

    @PostMapping("/{id}/approve")
    public ApiResponse<Void> approveSeller(@PathVariable String id) {
        SellerApprovalRequest request = sellerApprovalRequestRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        if (request.getStatus() != SellerApprovalStatus.PENDING) {
            throw new AppException(ErrorCode.VALIDATION_ERROR);
        }

        boolean alreadySeller = userRoleRepository.existsByUserIdAndRoleRoleName(
                request.getUser().getId(),
                "SELLER"
        );

        if (!alreadySeller) {
            Role sellerRole = roleRepository.findByRoleName("SELLER")
                    .orElseThrow(() -> new AppException(ErrorCode.INTERNAL_SERVER_ERROR));

            UserRole userRole = new UserRole();
            userRole.setUser(request.getUser());
            userRole.setRole(sellerRole);
            userRoleRepository.save(userRole);
        }

        request.setStatus(SellerApprovalStatus.APPROVED);
        sellerApprovalRequestRepository.save(request);

        return ApiResponse.<Void>builder()
                .success(true)
                .code("APPROVE_SELLER_SUCCESS")
                .message("Seller approved successfully")
                .build();
    }

    @PostMapping("/{id}/reject")
    public ApiResponse<Void> rejectSeller(
            @PathVariable String id,
            @RequestParam(required = false) String note
    ) {
        SellerApprovalRequest request = sellerApprovalRequestRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        if (request.getStatus() != SellerApprovalStatus.PENDING) {
            throw new AppException(ErrorCode.VALIDATION_ERROR);
        }

        request.setStatus(SellerApprovalStatus.REJECTED);
        request.setAdminNote(note);
        sellerApprovalRequestRepository.save(request);

        return ApiResponse.<Void>builder()
                .success(true)
                .code("REJECT_SELLER_SUCCESS")
                .message("Seller rejected successfully")
                .build();
    }

    private SellerApprovalResponse toResponse(SellerApprovalRequest request) {
        return SellerApprovalResponse.builder()
                .id(request.getId())
                .userId(request.getUser().getId())
                .username(request.getUser().getUsername())
                .email(request.getUser().getEmail())
                .businessLicenseUrl(request.getBusinessLicenseUrl())
                .status(request.getStatus())
                .adminNote(request.getAdminNote())
                .build();
    }
}