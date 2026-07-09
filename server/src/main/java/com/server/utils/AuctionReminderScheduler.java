package com.server.utils;

import com.server.dto.rabbitMQ.EmailMessage;
import com.server.entity.Auction;
import com.server.enums.AuctionStatus;
import com.server.enums.EmailType;
import com.server.messaging.EmailProducer;
import com.server.repository.AuctionRepository;
import com.server.repository.AuctionSubcriptionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class AuctionReminderScheduler {

    private static final int EMAIL_BATCH_SIZE = 200;
    private static final long REMIND_BEFORE_HOURS = 1;

    private final AuctionRepository auctionRepository;
    private final AuctionSubcriptionRepository auctionSubcriptionRepository;
    private final EmailProducer emailProducer;

    /**
     * Runs frequently and scans a narrow time window to enqueue reminders.
     * Idempotency is enforced by EmailLog at send-time.
     */
    @Scheduled(fixedDelay = 30000, zone = "Asia/Ho_Chi_Minh")
    public void enqueueAuctionReminders() {
        LocalDateTime now = LocalDateTime.now();

        LocalDateTime target = now.plusHours(REMIND_BEFORE_HOURS);

        // Add small padding to avoid missing due to scheduler drift.
        LocalDateTime from = target.minusSeconds(45);
        LocalDateTime to = target.plusMinutes(1).plusSeconds(45);

        List<Auction> auctions = auctionRepository.findByStartTimeBetweenOrderByStartTimeAsc(from, to)
                .stream()
                .filter(a -> a.getStatus() == AuctionStatus.SCHEDULED)
                .toList();

        if (auctions.isEmpty()) return;

        for (Auction auction : auctions) {
            try {
                List<String> emails = auctionSubcriptionRepository.findActiveEmailsByAuctionId(auction.getId());
                if (emails == null || emails.isEmpty()) {
                    continue;
                }

                String productName = auction.getProduct() != null ? auction.getProduct().getName() : "Auction";
                String startTime = auction.getStartTime() != null ? auction.getStartTime().toString() : null;

                Map<String, Object> data = new HashMap<>();
                data.put("productName", productName);
                data.put("startTime", startTime);

                for (int i = 0; i < emails.size(); i += EMAIL_BATCH_SIZE) {
                    List<String> batch = emails.subList(i, Math.min(i + EMAIL_BATCH_SIZE, emails.size()));

                    EmailMessage message = EmailMessage.builder()
                            .emails(batch)
                            .type(EmailType.AUCTION_REMINDER)
                            .auctionId(auction.getId())
                            .data(Map.copyOf(data))
                            .build();

                    emailProducer.sendAuctionReminder(message);
                }

            } catch (Exception e) {
                log.error("Failed to enqueue reminder for auction {}", auction.getId(), e);
            }
        }
    }
}
