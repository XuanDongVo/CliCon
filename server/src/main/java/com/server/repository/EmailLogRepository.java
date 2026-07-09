package com.server.repository;

import com.server.entity.EmailLog;
import com.server.enums.EmailType;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EmailLogRepository extends JpaRepository<EmailLog, String> {

    boolean existsByEmailAndTypeAndRefId(String email, EmailType type, String refId);
}
