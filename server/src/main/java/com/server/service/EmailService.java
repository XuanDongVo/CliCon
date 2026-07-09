package com.server.service;

import com.server.dto.rabbitMQ.EmailMessage;
import com.server.dto.rabbitMQ.DailyAuctionDigestItem;
import com.server.entity.Auction;
import com.server.entity.AuctionOrder;
import com.server.entity.Complaint;
import com.server.entity.DailySubscribe;
import com.server.entity.EmailLog;
import com.server.enums.EmailType;
import com.server.repository.DailySubscribeRepository;
import com.server.repository.EmailLogRepository;
import com.server.repository.AuctionRepository;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.thymeleaf.context.Context;
import org.springframework.beans.factory.annotation.Value;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.Optional;
import java.util.List;

import org.thymeleaf.spring6.SpringTemplateEngine;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
public class EmailService {
    private final JavaMailSender mailSender;
    private final SpringTemplateEngine templateEngine;
    private final EmailLogRepository emailLogRepository;
    private final AuctionRepository auctionRepository;
    private final DailySubscribeRepository dailySubscribeRepository;

    @Value("${app.web.base-url:${app.server.base-url:http://localhost:3000}}")
    private String webBaseUrl;

    @Value("${app.api.base-url:http://localhost:8080}")
    private String apiBaseUrl;

    private static final String UNSUBSCRIBE_PATH = "/v1/daily/subscribe/unsubscribe";

    public void sendDailyEmailAuction(String email, EmailMessage message) {
        Context context = new Context();
        context.setVariables(message.getData());

        Object obj = message.getData().get("auctions");

        List<DailyAuctionDigestItem> auctions = Collections.emptyList();

        if (obj instanceof List<?>) {
            auctions = ((List<?>) obj).stream()
                    .filter(DailyAuctionDigestItem.class::isInstance)
                    .map(DailyAuctionDigestItem.class::cast)
                    .toList();
        }

        if (auctions.isEmpty()) {
            return;
        }

        boolean subscribed = dailySubscribeRepository
                .existsByEmailAndActiveTrue(email);

        if (!subscribed) return;

        String today = LocalDate.now().toString();
        boolean exists = emailLogRepository.existsByEmailAndTypeAndRefId(
                email,
                EmailType.DAILY_DIGEST,
                today
        );

        if (exists) return;

        context.setVariable("auctions", auctions);

        Object existingCta = context.getVariable("ctaUrl");
        if (existingCta == null) {
            context.setVariable("ctaUrl", webBaseUrl + "/user/auction");
        }

        String unsubscribeUrl = buildUnsubscribeUrl(email);
        context.setVariable("unsubscribeUrl", unsubscribeUrl);

        String html = templateEngine.process("daily-digest", context);

        sendHtml(email, "Today's Auctions", html);

        EmailLog log = new EmailLog();
        log.setEmail(email);
        log.setType(EmailType.DAILY_DIGEST);
        log.setRefId(today);

        emailLogRepository.save(log);
    }

    public void sendAuctionReminderEmail(String email, EmailMessage message) {
        if (message == null || message.getAuctionId() == null || message.getAuctionId().isBlank()) {
            return;
        }

        String auctionId = message.getAuctionId();
        String refId = auctionId + ":START_MINUS_60M";

        boolean exists = emailLogRepository.existsByEmailAndTypeAndRefId(
                email,
                EmailType.AUCTION_REMINDER,
                refId
        );
        if (exists) return;

        Auction auction = auctionRepository.findById(auctionId).orElse(null);
        if (auction == null) {
            return;
        }

        // Only remind if auction hasn't started yet
        if (auction.getStartTime() == null || !auction.getStartTime().isAfter(java.time.LocalDateTime.now())) {
            return;
        }

        Context context = new Context();
        context.setVariable("productName",
                auction.getProduct() != null ? auction.getProduct().getName() : "Auction");
        context.setVariable("startTime", auction.getStartTime().toString());
        context.setVariable("ctaUrl", webBaseUrl + "/user/auction/" + auctionId);

        String html = templateEngine.process("auction-reminder", context);

        String subject = "Nhắc nhở: đấu giá sắp bắt đầu";
        if (auction.getProduct() != null && auction.getProduct().getName() != null) {
            subject = "Nhắc nhở: " + auction.getProduct().getName() + " sắp bắt đầu";
        }

        sendHtml(email, subject, html);

        EmailLog log = new EmailLog();
        log.setEmail(email);
        log.setType(EmailType.AUCTION_REMINDER);
        log.setRefId(refId);
        emailLogRepository.save(log);
    }

    public void sendAuctionWinnerPaymentNotice(AuctionOrder order) {
        if (order == null || order.getWinner() == null || order.getWinner().getEmail() == null) {
            return;
        }

        String email = order.getWinner().getEmail();
        String refId = order.getId() + ":WINNER_NOTICE";
        if (emailLogRepository.existsByEmailAndTypeAndRefId(email, EmailType.AUCTION_WINNER_PAYMENT_NOTICE, refId)) {
            return;
        }

        Context context = new Context();
        context.setVariable("username", order.getWinner().getUsername());
        context.setVariable("productName", order.getAuction().getProduct().getName());
        context.setVariable("auctionId", order.getAuction().getId());
        context.setVariable("winningAmount", String.format("%,.0f", order.getWinningAmount()));
        context.setVariable("deadline", order.getPaymentDeadlineAt().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")));
        context.setVariable("paymentUrl", webBaseUrl + "/user/auction/payments");

        String html = templateEngine.process("auction-winner-payment", context);
        sendHtml(email, "Chuc mung ban da thang dau gia", html);

        EmailLog log = new EmailLog();
        log.setEmail(email);
        log.setType(EmailType.AUCTION_WINNER_PAYMENT_NOTICE);
        log.setRefId(refId);
        emailLogRepository.save(log);
    }

    public void sendAuctionPaymentExpiredNotice(AuctionOrder order) {
        if (order == null || order.getWinner() == null || order.getWinner().getEmail() == null) {
            return;
        }

        String email = order.getWinner().getEmail();
        String refId = order.getId() + ":PAYMENT_EXPIRED";
        if (emailLogRepository.existsByEmailAndTypeAndRefId(email, EmailType.AUCTION_PAYMENT_EXPIRED, refId)) {
            return;
        }

        Context context = new Context();
        context.setVariable("username", order.getWinner().getUsername());
        context.setVariable("productName", order.getAuction().getProduct().getName());
        context.setVariable("auctionId", order.getAuction().getId());
        context.setVariable("winningAmount", String.format("%,.0f", order.getWinningAmount()));
        context.setVariable("paymentsUrl", webBaseUrl + "/user/auction/payments");

        String html = templateEngine.process("auction-payment-expired", context);
        sendHtml(email, "Don thanh toan dau gia da het han", html);

        EmailLog log = new EmailLog();
        log.setEmail(email);
        log.setType(EmailType.AUCTION_PAYMENT_EXPIRED);
        log.setRefId(refId);
        emailLogRepository.save(log);
    }

    public void sendAuctionUnsoldNotice(Auction auction) {
        if (auction == null || auction.getSeller() == null || auction.getSeller().getEmail() == null) {
            return;
        }

        String email = auction.getSeller().getEmail();
        String refId = auction.getId() + ":UNSOLD_NOTICE";
        if (emailLogRepository.existsByEmailAndTypeAndRefId(email, EmailType.AUCTION_PAYMENT_EXPIRED, refId)) {
            return;
        }

        String productName = auction.getProduct() != null && auction.getProduct().getName() != null
                ? auction.getProduct().getName()
                : "Auction";

        String html = "<div style='font-family:Arial,sans-serif;line-height:1.6'>"
                + "<h2>Phiên đấu giá chưa có người mua cuối cùng</h2>"
                + "<p>Sản phẩm <strong>" + productName + "</strong> đã hết thời hạn thanh toán nhưng không còn người mua tiếp theo.</p>"
                + "<p>Vui lòng kiểm tra phiên đấu giá: <a href='" + webBaseUrl + "/user/auction/" + auction.getId() + "'>Xem phiên đấu giá</a></p>"
                + "</div>";

        sendHtml(email, "Phiên đấu giá chưa bán được", html);

        EmailLog log = new EmailLog();
        log.setEmail(email);
        log.setType(EmailType.AUCTION_PAYMENT_EXPIRED);
        log.setRefId(refId);
        emailLogRepository.save(log);
    }


    /**
     * Gửi email thông báo cho người dùng khi admin cập nhật trạng thái/phản hồi khiếu nại
     */
    public void sendComplaintAdminReplyEmail(Complaint complaint) {
        if (complaint == null) {
            return;
        }

        String email = null;
        if (complaint.getContactEmail() != null && !complaint.getContactEmail().isBlank()) {
            email = complaint.getContactEmail().trim();
        } else if (complaint.getUser() != null
                && complaint.getUser().getEmail() != null
                && !complaint.getUser().getEmail().isBlank()) {
            email = complaint.getUser().getEmail().trim();
        }

        if (email == null || email.isBlank()) {
            return;
        }

        String complaintId = complaint.getId() == null ? "" : complaint.getId();
        String shortId = shortId(complaintId);
        String username = complaint.getUser() != null && complaint.getUser().getUsername() != null
                ? complaint.getUser().getUsername()
                : "Quý khách";
        String title = complaint.getTitle() == null ? "Khiếu nại của bạn" : complaint.getTitle();
        String statusLabel = getComplaintStatusLabel(complaint);
        String targetName = getComplaintTargetName(complaint);
        String adminReply = complaint.getAdminReply() == null || complaint.getAdminReply().isBlank()
                ? "Admin đã cập nhật trạng thái xử lý khiếu nại của bạn. Vui lòng đăng nhập hệ thống để theo dõi chi tiết."
                : complaint.getAdminReply().trim();

        String detailUrl = webBaseUrl + "/user/complaints";

        String html = ""
                + "<div style='font-family:Arial,sans-serif;background:#f6f6f6;padding:24px;color:#111'>"
                + "  <div style='max-width:640px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #eee'>"
                + "    <div style='background:#111;color:#fff;padding:22px 28px'>"
                + "      <div style='letter-spacing:6px;font-size:20px;font-weight:700'>CLICON</div>"
                + "      <div style='font-size:13px;color:#ccc;margin-top:4px'>Cập nhật xử lý khiếu nại</div>"
                + "    </div>"
                + "    <div style='padding:28px'>"
                + "      <p style='margin:0 0 14px'>Xin chào <strong>" + escapeHtml(username) + "</strong>,</p>"
                + "      <p style='margin:0 0 18px;line-height:1.6'>Khiếu nại của bạn đã được admin cập nhật. Thông tin chi tiết như sau:</p>"
                + "      <div style='background:#fafafa;border:1px solid #eee;border-radius:12px;padding:16px;margin-bottom:18px'>"
                + "        <p style='margin:0 0 8px'><strong>Mã khiếu nại:</strong> #" + escapeHtml(shortId) + "</p>"
                + "        <p style='margin:0 0 8px'><strong>Tiêu đề:</strong> " + escapeHtml(title) + "</p>"
                + "        <p style='margin:0 0 8px'><strong>Liên quan đến:</strong> " + escapeHtml(targetName) + "</p>"
                + "        <p style='margin:0'><strong>Trạng thái:</strong> " + escapeHtml(statusLabel) + "</p>"
                + "      </div>"
                + "      <div style='margin-bottom:22px'>"
                + "        <p style='font-weight:700;margin:0 0 8px'>Phản hồi từ admin</p>"
                + "        <div style='white-space:pre-line;background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;padding:16px;line-height:1.6'>"
                + escapeHtml(adminReply)
                + "        </div>"
                + "      </div>"
                + "    </div>"
                + "  </div>"
                + "</div>";

        String subject = "CLICON - Phản hồi khiếu nại #" + shortId;
        sendHtml(email, subject, html);
    }

    /**
     * Có thể dùng lại sau này cho chức năng quên mật khẩu gửi OTP.
     * Hiện tại chưa gọi ở đâu nên không ảnh hưởng luồng cũ.
     */
    public void sendOtpEmail(String email, String otp, int expiredMinutes) {
        if (email == null || email.isBlank() || otp == null || otp.isBlank()) {
            return;
        }

        String html = ""
                + "<div style='font-family:Arial,sans-serif;background:#f6f6f6;padding:24px;color:#111'>"
                + "  <div style='max-width:560px;margin:0 auto;background:#fff;border-radius:16px;padding:28px;border:1px solid #eee'>"
                + "    <h2 style='margin:0 0 12px'>Mã xác thực OTP</h2>"
                + "    <p style='line-height:1.6'>Mã OTP của bạn là:</p>"
                + "    <div style='font-size:32px;letter-spacing:8px;font-weight:700;background:#f5f5f5;border-radius:12px;padding:16px;text-align:center'>"
                + escapeHtml(otp.trim())
                + "    </div>"
                + "    <p style='line-height:1.6;color:#666'>Mã có hiệu lực trong " + expiredMinutes + " phút. Không chia sẻ mã này cho bất kỳ ai.</p>"
                + "  </div>"
                + "</div>";

        sendHtml(email.trim(), "CLICON - Mã xác thực OTP", html);
    }

    private String buildUnsubscribeUrl(String email) {
        Optional<DailySubscribe> subOpt = dailySubscribeRepository.findByEmail(email);

        String encodedEmail = URLEncoder.encode(email, StandardCharsets.UTF_8);

        if (subOpt.isPresent()) {
            return apiBaseUrl
                    + UNSUBSCRIBE_PATH
                    + "?subId=" + subOpt.get().getId()
                    + "&email=" + encodedEmail;
        }

        return apiBaseUrl
                + UNSUBSCRIBE_PATH
                + "?email=" + encodedEmail;
    }


    private String getComplaintStatusLabel(Complaint complaint) {
        if (complaint == null || complaint.getStatus() == null) {
            return "Chưa xác định";
        }

        return switch (complaint.getStatus().name()) {
            case "PENDING" -> "Chờ xử lý";
            case "PROCESSING" -> "Đang xử lý";
            case "RESOLVED" -> "Đã xử lý";
            case "REJECTED" -> "Từ chối";
            case "CANCELLED" -> "Đã hủy";
            default -> complaint.getStatus().name();
        };
    }

    private String getComplaintTargetName(Complaint complaint) {
        if (complaint == null) {
            return "Không xác định";
        }

        if (complaint.getOrder() != null) {
            return "Đơn hàng #" + complaint.getOrder().getId();
        }

        if (complaint.getAuction() != null) {
            if (complaint.getAuction().getProduct() != null
                    && complaint.getAuction().getProduct().getName() != null) {
                return "Phiên đấu giá - " + complaint.getAuction().getProduct().getName();
            }
            return "Phiên đấu giá #" + complaint.getAuction().getId();
        }

        if (complaint.getAuctionOrder() != null) {
            return "Đơn đấu giá #" + complaint.getAuctionOrder().getId();
        }

        if (complaint.getProduct() != null) {
            return complaint.getProduct().getName();
        }

        if (complaint.getTargetType() != null) {
            return switch (complaint.getTargetType().name()) {
                case "ORDER" -> "Đơn hàng";
                case "AUCTION_SESSION" -> "Phiên đấu giá";
                case "OTHER" -> "Khác";
                default -> complaint.getTargetType().name();
            };
        }

        return "Không xác định";
    }

    private String shortId(String id) {
        if (id == null || id.isBlank()) {
            return "";
        }
        return id.length() <= 8 ? id : id.substring(0, 8);
    }

    private String escapeHtml(String value) {
        if (value == null) {
            return "";
        }

        return value
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#39;");
    }

    private void sendHtml(String to, String subject, String html) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper =
                    new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(html, true);

            mailSender.send(message);

        } catch (Exception e) {
            throw new RuntimeException("Send email failed", e);
        }
    }

}
