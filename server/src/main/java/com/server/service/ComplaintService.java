package com.server.service;

import com.server.dto.request.complaint.CreateComplaintRequest;
import com.server.dto.request.complaint.UpdateComplaintStatusRequest;
import com.server.dto.response.complaint.ComplaintResponse;
import com.server.entity.*;
import com.server.enums.ComplaintPriority;
import com.server.enums.ComplaintStatus;
import com.server.enums.ComplaintTargetType;
import com.server.enums.ComplaintType;
import com.server.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final AuctionOrderRepository auctionOrderRepository;
    private final AuctionRepository auctionRepository;
    private final ProductRepository productRepository;
    private final CloudinaryService cloudinaryService;
    private final EmailService emailService;

    @Transactional
    public ComplaintResponse createComplaint(
            String userId,
            CreateComplaintRequest request,
            List<MultipartFile> files
    ) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        validateComplaintType(request.targetType(), request.complaintType());

        Complaint complaint = new Complaint();
        complaint.setUser(user);
        complaint.setTargetType(request.targetType());
        complaint.setComplaintType(request.complaintType());

        // Giao diện mới đã bỏ mức độ ưu tiên, BE giữ mặc định NORMAL để không cần sửa DB.
        complaint.setPriority(ComplaintPriority.NORMAL);
        complaint.setStatus(ComplaintStatus.PENDING);

        complaint.setTitle(request.title().trim());
        complaint.setContent(request.content().trim());
        complaint.setContactEmail(normalizeNullable(request.contactEmail()));
        complaint.setContactPhone(normalizeNullable(request.contactPhone()));

        bindTarget(complaint, request, userId);

        if (files != null && !files.isEmpty()) {
            complaint.setAttachments(uploadAttachments(files));
        }

        Complaint saved = complaintRepository.save(complaint);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public Page<ComplaintResponse> getMyComplaints(String userId, Pageable pageable) {
        return complaintRepository
                .findByUserIdOrderByCreatedAtDesc(userId, pageable)
                .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public ComplaintResponse getMyComplaintDetail(String userId, String complaintId) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new IllegalArgumentException("Complaint not found"));

        if (!complaint.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("You do not have permission to view this complaint");
        }

        return toResponse(complaint);
    }

    @Transactional
    public ComplaintResponse cancelMyComplaint(String userId, String complaintId) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new IllegalArgumentException("Complaint not found"));

        if (!complaint.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("You do not have permission to cancel this complaint");
        }

        if (complaint.getStatus() == ComplaintStatus.RESOLVED
                || complaint.getStatus() == ComplaintStatus.REJECTED
                || complaint.getStatus() == ComplaintStatus.CANCELLED) {
            throw new IllegalArgumentException("This complaint cannot be cancelled");
        }

        complaint.setStatus(ComplaintStatus.CANCELLED);
        return toResponse(complaintRepository.save(complaint));
    }

    @Transactional(readOnly = true)
    public Page<ComplaintResponse> getAllComplaints(ComplaintStatus status, Pageable pageable) {
        if (status != null) {
            return complaintRepository
                    .findByStatusOrderByCreatedAtDesc(status, pageable)
                    .map(this::toResponse);
        }

        return complaintRepository
                .findAllByOrderByCreatedAtDesc(pageable)
                .map(this::toResponse);
    }

    @Transactional
    public ComplaintResponse updateComplaintStatus(
            String complaintId,
            UpdateComplaintStatusRequest request
    ) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new IllegalArgumentException("Complaint not found"));

        if (complaint.getStatus() == ComplaintStatus.CANCELLED) {
            throw new IllegalArgumentException("Cannot update a cancelled complaint");
        }

        ComplaintStatus previousStatus = complaint.getStatus();
        String previousAdminReply = complaint.getAdminReply();

        complaint.setStatus(request.status());

        if (request.adminReply() != null) {
            complaint.setAdminReply(normalizeNullable(request.adminReply()));
        }

        Complaint saved = complaintRepository.save(complaint);

        if (shouldSendUpdateEmail(previousStatus, previousAdminReply, saved)) {
            sendComplaintUpdateEmailSafely(saved);
        }

        return toResponse(saved);
    }


    private void sendComplaintUpdateEmailSafely(Complaint complaint) {
        try {
            emailService.sendComplaintAdminReplyEmail(complaint);
        } catch (Exception e) {
            // Không ném lỗi ra ngoài để tránh trường hợp gửi mail thất bại làm hỏng thao tác cập nhật xử lý.
            System.err.println("Send complaint update email failed: " + e.getMessage());
        }
    }

    private boolean shouldSendUpdateEmail(
            ComplaintStatus previousStatus,
            String previousAdminReply,
            Complaint saved
    ) {
        boolean statusChanged = previousStatus != saved.getStatus();
        boolean replyChanged = !Objects.equals(
                normalizeNullable(previousAdminReply),
                normalizeNullable(saved.getAdminReply())
        );

        return statusChanged || replyChanged;
    }

    private void validateComplaintType(ComplaintTargetType targetType, ComplaintType complaintType) {
        if (targetType == null || complaintType == null) {
            throw new IllegalArgumentException("Vui lòng chọn đầy đủ đối tượng và loại khiếu nại");
        }

        boolean valid;

        if (targetType == ComplaintTargetType.ORDER) {
            valid = Set.of(
                    ComplaintType.PRODUCT_NOT_AS_DESCRIBED,
                    ComplaintType.PRODUCT_DAMAGED,
                    ComplaintType.PAYMENT_PROBLEM,
                    ComplaintType.SHIPPING_PROBLEM,
                    ComplaintType.SELLER_NO_RESPONSE,
                    ComplaintType.OTHER
            ).contains(complaintType);
        } else if (targetType == ComplaintTargetType.AUCTION_SESSION) {
            valid = Set.of(
                    ComplaintType.AUCTION_BID_PROBLEM,
                    ComplaintType.AUCTION_RESULT_PROBLEM,
                    ComplaintType.PAYMENT_PROBLEM,
                    ComplaintType.SELLER_NO_RESPONSE,
                    ComplaintType.OTHER
            ).contains(complaintType);
        } else if (targetType == ComplaintTargetType.OTHER) {
            valid = complaintType == ComplaintType.OTHER;
        } else {
            valid = false;
        }

        if (!valid) {
            throw new IllegalArgumentException("Loại khiếu nại không phù hợp với đối tượng đã chọn");
        }
    }

    private void bindTarget(Complaint complaint, CreateComplaintRequest request, String userId) {
        ComplaintTargetType targetType = request.targetType();

        if (targetType == ComplaintTargetType.OTHER) {
            complaint.setOrder(null);
            complaint.setAuction(null);
            complaint.setAuctionOrder(null);
            complaint.setProduct(null);
            return;
        }

        if (targetType == ComplaintTargetType.PRODUCT) {
            throw new IllegalArgumentException("Khiếu nại sản phẩm riêng không còn được hỗ trợ. Vui lòng chọn Đơn hàng hoặc Phiên đấu giá");
        }

        if (targetType == ComplaintTargetType.AUCTION_ORDER || targetType == ComplaintTargetType.AUCTION) {
            throw new IllegalArgumentException("Loại khiếu nại đấu giá cũ không còn được hỗ trợ. Vui lòng chọn Phiên đấu giá");
        }

        if (request.targetId() == null || request.targetId().isBlank()) {
            throw new IllegalArgumentException("Vui lòng nhập mã liên quan");
        }

        String targetId = request.targetId().trim();

        switch (targetType) {
            case ORDER -> {
//                Order order = orderRepository.findById(targetId)
                Order order = orderRepository.findByOrderCode(targetId)
                        .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy đơn hàng"));

                if (!order.getUser().getId().equals(userId)) {
                    throw new IllegalArgumentException("Bạn chỉ có thể khiếu nại đơn hàng của chính mình");
                }

                complaint.setOrder(order);
                complaint.setAuction(null);
                complaint.setAuctionOrder(null);
                complaint.setProduct(null);
            }

            case AUCTION_SESSION -> {
                Auction auction = auctionRepository.findById(targetId)
                        .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy phiên đấu giá"));

                complaint.setAuction(auction);
                complaint.setOrder(null);
                complaint.setAuctionOrder(null);
                complaint.setProduct(null);
            }

            default -> throw new IllegalArgumentException("Đối tượng khiếu nại không hợp lệ");
        }
    }

    private List<Image> uploadAttachments(List<MultipartFile> files) {
        List<Image> images = new ArrayList<>();

        for (MultipartFile file : files) {
            if (file == null || file.isEmpty()) {
                continue;
            }

            String contentType = file.getContentType();
            if (contentType == null || !contentType.startsWith("image/")) {
                throw new IllegalArgumentException("Only image files are allowed");
            }

            try {
                String imageUrl = cloudinaryService.uploadImage(file);

                Image image = new Image();
                image.setUrl(imageUrl);
                image.setDescription("Complaint attachment");

                images.add(image);
            } catch (Exception e) {
                throw new IllegalArgumentException("Upload complaint attachment failed: " + e.getMessage());
            }
        }

        return images;
    }

    private ComplaintResponse toResponse(Complaint complaint) {
        String targetId = null;
        String targetName = null;

        if (complaint.getOrder() != null) {
            targetId = complaint.getOrder().getOrderCode();
            targetName = "Đơn hàng #" + complaint.getOrder().getOrderCode();
        }

        if (complaint.getAuctionOrder() != null) {
            targetId = complaint.getAuctionOrder().getId();
            targetName = complaint.getAuctionOrder().getAuction() != null
                    && complaint.getAuctionOrder().getAuction().getProduct() != null
                    ? complaint.getAuctionOrder().getAuction().getProduct().getName()
                    : "Đơn hàng đấu giá #" + complaint.getAuctionOrder().getId();
        }

        if (complaint.getAuction() != null) {
            targetId = complaint.getAuction().getId();
            targetName = complaint.getAuction().getProduct() != null
                    ? "Phiên đấu giá - " + complaint.getAuction().getProduct().getName()
                    : "Phiên đấu giá #" + complaint.getAuction().getId();
        }

        if (complaint.getProduct() != null) {
            targetId = complaint.getProduct().getId();
            targetName = complaint.getProduct().getName();
        }

        List<String> attachments = complaint.getAttachments() == null
                ? List.of()
                : complaint.getAttachments()
                .stream()
                .map(Image::getUrl)
                .toList();

        return new ComplaintResponse(
                complaint.getId(),
                complaint.getUser().getId(),
                complaint.getUser().getUsername(),
                complaint.getTargetType(),
                targetId,
                targetName,
                complaint.getComplaintType(),
                complaint.getStatus(),
                complaint.getTitle(),
                complaint.getContent(),
                complaint.getContactEmail(),
                complaint.getContactPhone(),
                complaint.getAdminReply(),
                attachments,
                complaint.getCreatedAt(),
                complaint.getUpdatedAt()
        );
    }

    private String normalizeNullable(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }

        return value.trim();
    }
}
