package com.server.utils;

import com.server.dto.rabbitMQ.DailyAuctionDigestItem;
import com.server.dto.rabbitMQ.EmailMessage;
import com.server.entity.Auction;
import com.server.entity.DailySubscribe;
import com.server.enums.AuctionStatus;
import com.server.enums.EmailType;
import com.server.messaging.EmailProducer;
import com.server.repository.AuctionRepository;
import com.server.repository.DailySubscribeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class DailyMailScheduler {

    private final EmailProducer emailProducer;
    private final DailySubscribeRepository repository;
    private final AuctionRepository auctionRepository;

    private static final int BATCH_SIZE = 100;

    @Scheduled(cron = "0 0 8 * * ?",  zone = "Asia/Ho_Chi_Minh")
    public void sendDailyDigest() {

        LocalDateTime dayStart = LocalDate.now().atStartOfDay();
        LocalDateTime dayEnd = dayStart.plusDays(1);

        List<DailyAuctionDigestItem> auctions = auctionRepository
                .findByStartTimeBetweenOrderByStartTimeAsc(dayStart, dayEnd)
                .stream()
                .filter(auction -> auction.getStatus() == AuctionStatus.SCHEDULED
                        || auction.getStatus() == AuctionStatus.OPEN)
                .map(this::mapAuctionToEmailItem)
                .toList();

        if (auctions.isEmpty()) return;

        int page = 0;
        Page<DailySubscribe> subs;

        do {
            subs = repository.findByActiveTrue(PageRequest.of(page, BATCH_SIZE));

            List<String> emails = subs.getContent()
                    .stream()
                    .map(DailySubscribe::getEmail)
                    .toList();

            if (!emails.isEmpty()) {

                EmailMessage message = EmailMessage.builder()
                        .emails(emails)
                        .type(EmailType.DAILY_DIGEST)
                        .data(Map.of(
                                "date", LocalDate.now().toString(),
                                "auctions", auctions
                        ))
                        .build();

                emailProducer.sendDailyDigest(message);
            }

            page++;

        } while (subs.hasNext());
    }

    private DailyAuctionDigestItem mapAuctionToEmailItem(Auction auction) {
        String imageUrl = null;
        if (auction.getProduct() != null
                && auction.getProduct().getImages() != null
                && !auction.getProduct().getImages().isEmpty()) {
            imageUrl = auction.getProduct().getImages().get(0).getUrl();
        }

        String title = auction.getProduct() != null ? auction.getProduct().getName() : "Auction";
        String price = String.format("%.0f", auction.getCurrentPrice());

        return new DailyAuctionDigestItem(
                imageUrl != null ? imageUrl : "https://via.placeholder.com/72x72?text=A",
                title,
                "$" + price,
                auction.getId()
        );
    }
}