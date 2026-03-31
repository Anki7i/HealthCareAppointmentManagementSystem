
package com.edutech.healthcare_appointment_management_system.service;

import com.edutech.healthcare_appointment_management_system.config.MailConfig;
import com.edutech.healthcare_appointment_management_system.entity.OtpVerification;
import com.edutech.healthcare_appointment_management_system.entity.OtpVerification.OtpPurpose;
import com.edutech.healthcare_appointment_management_system.repository.OtpVerificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class OtpService {
    @Autowired private OtpVerificationRepository otpRepo;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private EmailService emailService;
    private final SecureRandom random = new SecureRandom();

    @Transactional
    public void generateAndSendOtp(String email, String recipientName, OtpPurpose purpose) {
        enforceRateLimit(email);

        // Invalidate any existing OTPs for this email+purpose
        otpRepo.invalidatePriorOtps(email, purpose);

        // Generate plain 6-digit OTP
        String plainOtp = String.format("%06d", random.nextInt(1_000_000));

        // Hash it for storage
        String hashedOtp = passwordEncoder.encode(plainOtp);

        // Persist
        OtpVerification record = new OtpVerification();
        record.setEmail(email);
        record.setOtpHash(hashedOtp);
        record.setPurpose(purpose);
        record.setExpiryTime(LocalDateTime.now().plusMinutes(MailConfig.OTP_VALID_MINUTES));
        record.setUsed(false);
        record.setCreatedAt(LocalDateTime.now());
        otpRepo.save(record);
        emailService.sendOtpEmail(email, recipientName, plainOtp, purpose.name());
    }
    @Transactional
    public boolean verifyOtp(String email, String plainOtp, OtpPurpose purpose) {
        List<OtpVerification> active = otpRepo.findActiveOtps(email, purpose, LocalDateTime.now());

        for (OtpVerification record : active) {
            if (record.isExpired() || record.isUsed()) continue;

            // BCrypt match
            if (passwordEncoder.matches(plainOtp, record.getOtpHash())) {
                record.setUsed(true);
                otpRepo.save(record);
                return true;
            }
        }
        return false;
    }


    private void enforceRateLimit(String email) {
        LocalDateTime oneHourAgo = LocalDateTime.now().minusHours(1);
        long count = otpRepo.countRecentOtps(email, oneHourAgo);
        if (count >= MailConfig.OTP_MAX_PER_HOUR) {
            throw new IllegalStateException(
                "Too many OTP requests. Please wait before requesting a new code.");
        }
    }
}