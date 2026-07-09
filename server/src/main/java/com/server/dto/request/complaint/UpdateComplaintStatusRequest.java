package com.server.dto.request.complaint;

import com.server.enums.ComplaintStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateComplaintStatusRequest(
        @NotNull ComplaintStatus status,

        @Size(max = 4000)
        String adminReply
) {
}