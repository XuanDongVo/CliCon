package com.server.service;

import com.server.entity.DailySubscribe;
import com.server.repository.DailySubscribeRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class DailySubscribeService {

    private final DailySubscribeRepository repository;

    public Optional<DailySubscribe> findByIdOrEmail(String subId, String email) {
        if (subId != null && !subId.isBlank()) {
            return repository.findByIdAndEmail(subId, email);
        }
        return repository.findByEmail(email);
    }

    @Transactional
    public void saveSubscribe(String email, String userId) {

        email = email.trim().toLowerCase();

        Optional<DailySubscribe> existingOpt = repository.findByEmail(email);

        if (existingOpt.isPresent()) {
            DailySubscribe existing = existingOpt.get();

            if (!existing.isActive()) {
                existing.setActive(true);

                if (userId != null) {
                    existing.setUserId(userId);
                }

                repository.save(existing);
            }

            return; // idempotent
        }

        DailySubscribe sub = new DailySubscribe();
        sub.setEmail(email);
        sub.setUserId(userId);
        sub.setActive(true);

        repository.save(sub);
    }

    @Transactional
    public boolean unsubscribe(String subId, String email) {
        Optional<DailySubscribe> opt = findByIdOrEmail(subId, email);

        if (opt.isEmpty()) return false;

        DailySubscribe s = opt.get();
        s.setActive(false);
        repository.save(s);

        return true;
    }

    @Transactional
    public DailySubscribe resubscribe(String subId, String email) {
        Optional<DailySubscribe> opt = findByIdOrEmail(subId, email);

        if (opt.isPresent()) {
            DailySubscribe s = opt.get();
            s.setActive(true);
            return repository.save(s);
        }

        DailySubscribe s = new DailySubscribe();
        s.setEmail(email);
        s.setActive(true);
        return repository.save(s);
    }
}
