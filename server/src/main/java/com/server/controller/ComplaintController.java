package com.server.controller;

import com.server.dto.request.complaint.CreateComplaintRequest;
import com.server.dto.request.complaint.UpdateComplaintStatusRequest;
import com.server.dto.response.ApiResponse;
import com.server.dto.response.complaint.ComplaintResponse;
import com.server.enums.ComplaintStatus;
import com.server.service.ComplaintService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/v1/complaints")
@RequiredArgsConstructor
public class ComplaintController {

    private final ComplaintService complaintService;

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ApiResponse<ComplaintResponse>> createComplaintJson(
            @Valid @RequestBody CreateComplaintRequest request,
            Authentication authentication
    ) {
        try {
            String userId = getUserId(authentication);

            ComplaintResponse data = complaintService.createComplaint(userId, request, null);

            return ResponseEntity.ok(
                    ApiResponse.<ComplaintResponse>builder()
                            .success(true)
                            .code("CREATE_COMPLAINT_SUCCESS")
                            .message("Gửi khiếu nại thành công")
                            .data(data)
                            .build()
            );
        } catch (Exception e) {
            return failure(e);
        }
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<ComplaintResponse>> createComplaintWithFiles(
            @RequestPart("request") @Valid CreateComplaintRequest request,
            @RequestPart(value = "files", required = false) List<MultipartFile> files,
            Authentication authentication
    ) {
        try {
            String userId = getUserId(authentication);

            ComplaintResponse data = complaintService.createComplaint(userId, request, files);

            return ResponseEntity.ok(
                    ApiResponse.<ComplaintResponse>builder()
                            .success(true)
                            .code("CREATE_COMPLAINT_SUCCESS")
                            .message("Gửi khiếu nại thành công")
                            .data(data)
                            .build()
            );
        } catch (Exception e) {
            return failure(e);
        }
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<Page<ComplaintResponse>>> getMyComplaints(
            @PageableDefault(size = 10) Pageable pageable,
            Authentication authentication
    ) {
        try {
            String userId = getUserId(authentication);

            Page<ComplaintResponse> data = complaintService.getMyComplaints(userId, pageable);

            return ResponseEntity.ok(
                    ApiResponse.<Page<ComplaintResponse>>builder()
                            .success(true)
                            .code("GET_MY_COMPLAINTS_SUCCESS")
                            .message("Lấy danh sách khiếu nại thành công")
                            .data(data)
                            .build()
            );
        } catch (Exception e) {
            return failure(e);
        }
    }

    @GetMapping("/admin")
    public ResponseEntity<ApiResponse<Page<ComplaintResponse>>> getAllComplaintsForAdmin(
            @RequestParam(value = "status", required = false) ComplaintStatus status,
            @PageableDefault(size = 10) Pageable pageable
    ) {
        try {
            Page<ComplaintResponse> data = complaintService.getAllComplaints(status, pageable);

            return ResponseEntity.ok(
                    ApiResponse.<Page<ComplaintResponse>>builder()
                            .success(true)
                            .code("GET_ADMIN_COMPLAINTS_SUCCESS")
                            .message("Lấy danh sách khiếu nại thành công")
                            .data(data)
                            .build()
            );
        } catch (Exception e) {
            return failure(e);
        }
    }

    @PatchMapping("/admin/{complaintId}/status")
    public ResponseEntity<ApiResponse<ComplaintResponse>> updateComplaintStatusForAdmin(
            @PathVariable String complaintId,
            @Valid @RequestBody UpdateComplaintStatusRequest request
    ) {
        try {
            ComplaintResponse data = complaintService.updateComplaintStatus(complaintId, request);

            return ResponseEntity.ok(
                    ApiResponse.<ComplaintResponse>builder()
                            .success(true)
                            .code("UPDATE_COMPLAINT_STATUS_SUCCESS")
                            .message("Cập nhật trạng thái khiếu nại thành công")
                            .data(data)
                            .build()
            );
        } catch (Exception e) {
            return failure(e);
        }
    }

    @GetMapping("/{complaintId}")
    public ResponseEntity<ApiResponse<ComplaintResponse>> getMyComplaintDetail(
            @PathVariable String complaintId,
            Authentication authentication
    ) {
        try {
            String userId = getUserId(authentication);

            ComplaintResponse data = complaintService.getMyComplaintDetail(userId, complaintId);

            return ResponseEntity.ok(
                    ApiResponse.<ComplaintResponse>builder()
                            .success(true)
                            .code("GET_COMPLAINT_DETAIL_SUCCESS")
                            .message("Lấy chi tiết khiếu nại thành công")
                            .data(data)
                            .build()
            );
        } catch (Exception e) {
            return failure(e);
        }
    }

    @PatchMapping("/{complaintId}/cancel")
    public ResponseEntity<ApiResponse<ComplaintResponse>> cancelMyComplaint(
            @PathVariable String complaintId,
            Authentication authentication
    ) {
        try {
            String userId = getUserId(authentication);

            ComplaintResponse data = complaintService.cancelMyComplaint(userId, complaintId);

            return ResponseEntity.ok(
                    ApiResponse.<ComplaintResponse>builder()
                            .success(true)
                            .code("CANCEL_COMPLAINT_SUCCESS")
                            .message("Hủy khiếu nại thành công")
                            .data(data)
                            .build()
            );
        } catch (Exception e) {
            return failure(e);
        }
    }

    private String getUserId(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new IllegalArgumentException("Unauthorized");
        }

        return authentication.getName();
    }

    private <T> ResponseEntity<ApiResponse<T>> failure(Exception e) {
        return ResponseEntity.badRequest().body(
                ApiResponse.<T>builder()
                        .success(false)
                        .code("400")
                        .message(e.getMessage())
                        .data(null)
                        .build()
        );
    }
}
