package com.server.repository;

import com.server.entity.DailySubscribe;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DailySubscribeRepository
        extends JpaRepository<DailySubscribe, String> {

    Optional<DailySubscribe> findByEmail(String email);

    Page<DailySubscribe> findByActiveTrue(Pageable pageable);

    boolean existsByEmailAndActiveTrue(String email);

    Optional<DailySubscribe> findByIdAndEmail(String id, String email);
}
