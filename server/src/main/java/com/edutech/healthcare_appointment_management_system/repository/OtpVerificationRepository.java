package com.edutech.healthcare_appointment_management_system.repository;

import com.edutech.healthcare_appointment_management_system.entity.OtpVerification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface OtpVerificationRepository extends JpaRepository<OtpVerification, Long> {

    /** Latest unused, non-expired OTP for an email + purpose */
    @Query("SELECT o FROM OtpVerification o WHERE o.email = :email AND o.purpose = :purpose " +
           "AND o.used = false AND o.expiryTime > :now ORDER BY o.createdAt DESC")
    List<OtpVerification> findActiveOtps(
            @Param("email") String email,
            @Param("purpose") OtpVerification.OtpPurpose purpose,
            @Param("now") LocalDateTime now);

    /** Count OTPs sent in the last hour for rate-limiting */
    @Query("SELECT COUNT(o) FROM OtpVerification o WHERE o.email = :email AND o.createdAt > :since")
    long countRecentOtps(@Param("email") String email, @Param("since") LocalDateTime since);

    /** Delete all expired OTPs — called by cleanup job */
    @Modifying
    @Transactional
    @Query("DELETE FROM OtpVerification o WHERE o.expiryTime < :now")
    void deleteExpiredOtps(@Param("now") LocalDateTime now);

    /** Invalidate all prior OTPs for email+purpose (when sending a new one) */
    @Modifying
    @Transactional
    @Query("UPDATE OtpVerification o SET o.used = true WHERE o.email = :email AND o.purpose = :purpose AND o.used = false")
    void invalidatePriorOtps(
            @Param("email") String email,
            @Param("purpose") OtpVerification.OtpPurpose purpose);
}