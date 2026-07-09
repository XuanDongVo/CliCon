package com.server.dto.response;

import com.server.enums.SellerApprovalStatus;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class SellerApprovalResponse {
    private String id;
    private String userId;
    private String username;
    private String email;
    private String businessLicenseUrl;
    private SellerApprovalStatus status;
    private String adminNote;
}