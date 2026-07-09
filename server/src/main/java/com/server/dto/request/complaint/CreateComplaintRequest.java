package com.server.dto.request.complaint;

import com.server.enums.ComplaintTargetType;
import com.server.enums.ComplaintType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateComplaintRequest(
        @NotNull ComplaintTargetType targetType,

        @NotNull ComplaintType complaintType,

        String targetId,

        @NotBlank
        @Size(max = 255)
        String title,

        @NotBlank
        @Size(max = 4000)
        String content,

        @Size(max = 255)
        String contactEmail,

        @Size(max = 30)
        String contactPhone
) {
}