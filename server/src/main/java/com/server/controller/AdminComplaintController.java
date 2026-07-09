package com.server.controller;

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
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/v1/admin/complaints")
@RequiredArgsConstructor
public class AdminComplaintController {

    private final ComplaintService complaintService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<ComplaintResponse>>> getAllComplaints(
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

    @PatchMapping("/{complaintId}/status")
    public ResponseEntity<ApiResponse<ComplaintResponse>> updateComplaintStatus(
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
