package com.edutech.healthcare_appointment_management_system.service;

import com.edutech.healthcare_appointment_management_system.repository.OtpVerificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

/**
 * Runs every 15 minutes to delete expired OTP records from the DB.
 * Keeps the otp_verifications table lean.
 */
@Service
public class OtpCleanupService {

    @Autowired
    private OtpVerificationRepository otpRepo;

    // Every 15 minutes: 15 * 60 * 1000 = 900000 ms
    @Scheduled(fixedDelay = 900_000)
    @Transactional
    public void cleanupExpiredOtps() {
        try {
            otpRepo.deleteExpiredOtps(LocalDateTime.now());
        } catch (Exception e) {
            System.err.println("[OtpCleanupService] Cleanup failed: " + e.getMessage());
        }
    }
}