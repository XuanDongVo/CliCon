package com.server.dto.response.complaint;

import com.server.enums.ComplaintStatus;
import com.server.enums.ComplaintTargetType;
import com.server.enums.ComplaintType;

import java.time.Instant;
import java.util.List;

public record ComplaintResponse(
        String id,

        String userId,
        String username,

        ComplaintTargetType targetType,
        String targetId,
        String targetName,

        ComplaintType complaintType,
        ComplaintStatus status,

        String title,
        String content,

        String contactEmail,
        String contactPhone,

        String adminReply,

        List<String> attachments,

        Instant createdAt,
        Instant updatedAt
) {
}