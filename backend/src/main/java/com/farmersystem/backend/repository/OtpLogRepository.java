package com.farmersystem.backend.repository;

import com.farmersystem.backend.model.OtpLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.Optional;

public interface OtpLogRepository extends JpaRepository<OtpLog, Long> {

    Optional<OtpLog> findTopByPhoneAndPurposeAndVerifiedFalseOrderByCreatedAtDesc(
            String phone, String purpose
    );

    void deleteByExpiresAtBefore(Instant now);
}