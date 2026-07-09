package com.server.service;

import com.server.entity.Auction;
import com.server.entity.AuctionSubcription;
import com.server.entity.User;
import com.server.repository.AuctionRepository;
import com.server.repository.AuctionSubcriptionRepository;
import com.server.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuctionWatchService {

    private final AuctionRepository auctionRepository;
    private final AuctionSubcriptionRepository auctionSubcriptionRepository;
    private final UserRepository userRepository;

    @Transactional
    public void watchAuction(String auctionId, String userId) {
        Auction auction = auctionRepository.findById(auctionId)
                .orElseThrow(() -> new IllegalArgumentException("Auction not found: " + auctionId));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + userId));

        String email = user.getEmail() == null ? null : user.getEmail().trim().toLowerCase();
        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("User email is required to watch an auction");
        }

        AuctionSubcription sub = auctionSubcriptionRepository
                .findByAuctionIdAndUserId(auction.getId(), userId)
                .orElseGet(AuctionSubcription::new);

        sub.setAuctionId(auction.getId());
        sub.setUserId(userId);
        sub.setEmail(email);
        sub.setActive(true);

        auctionSubcriptionRepository.save(sub);
    }

    @Transactional
    public void unwatchAuction(String auctionId, String userId) {
        AuctionSubcription sub = auctionSubcriptionRepository
                .findByAuctionIdAndUserId(auctionId, userId)
                .orElse(null);

        if (sub == null) {
            return; // idempotent
        }

        sub.setActive(false);
        auctionSubcriptionRepository.save(sub);
    }
}
