package com.edutech.healthcare_appointment_management_system.controller;

import com.edutech.healthcare_appointment_management_system.config.MailConfig;
import com.edutech.healthcare_appointment_management_system.dto.*;
import com.edutech.healthcare_appointment_management_system.entity.OtpVerification.OtpPurpose;
import com.edutech.healthcare_appointment_management_system.entity.User;
import com.edutech.healthcare_appointment_management_system.entity.User.VerificationStatus;
import com.edutech.healthcare_appointment_management_system.jwt.JwtUtil;
import com.edutech.healthcare_appointment_management_system.repository.UserRepository;
import com.edutech.healthcare_appointment_management_system.service.OtpService;
import com.edutech.healthcare_appointment_management_system.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;


@RestController
@RequestMapping("/api/auth")
public class OtpController {

    @Autowired private OtpService otpService;
    @Autowired private UserService userService;
    @Autowired private UserRepository userRepo;
    @Autowired private JwtUtil jwtUtil;

    // ── Send OTP ───────────────────────────────────────────────────────────

    @PostMapping("/send-otp")
    public ResponseEntity<?> sendOtp(@RequestBody SendOtpRequest req) {
        try {
            String email = normalizeEmail(req.getEmail());
            if (email == null || email.isEmpty()) {
                return bad("Email is required");
            }

            OtpPurpose purpose = parsePurpose(req.getPurpose());

            User user = userRepo.findByEmail(email).orElse(null);

            if (purpose == OtpPurpose.LOGIN) {
                if (user == null) return bad("No account found with this email");
                if (!user.isActive())
                    return bad("Your account has been deactivated. Contact support.");
                if (user.getVerificationStatus() == VerificationStatus.VERIFICATION_PENDING)
                    return bad("Email not verified. Use purpose=REGISTRATION to verify first.");
            }

            if (purpose == OtpPurpose.REGISTRATION) {
                if (user == null) return bad("No account found with this email. Please register first.");
                if (user.getVerificationStatus() == VerificationStatus.ACTIVE)
                    return bad("Email is already verified. You can log in normally.");
            }

            otpService.generateAndSendOtp(email, user != null ? user.getName() : null, purpose);

            OtpResponse resp = OtpResponse.ok(
                "OTP sent to " + maskEmail(email) + ". Valid for "
                + MailConfig.OTP_VALID_MINUTES + " minutes."
            );
            resp.setExpiresInMinutes(MailConfig.OTP_VALID_MINUTES);
            return ResponseEntity.ok(resp);

        } catch (IllegalStateException e) {
            // Rate limit
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                                 .body(OtpResponse.err(e.getMessage()));
        } catch (Exception e) {
            return bad("Failed to send OTP: " + e.getMessage());
        }
    }

    // ── Verify OTP ─────────────────────────────────────────────────────────

    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(@RequestBody VerifyOtpRequest req) {
        try {
            String email = normalizeEmail(req.getEmail());
            String otp   = req.getOtp() == null ? "" : req.getOtp().trim();

            if (email == null || otp.isEmpty()) return bad("Email and OTP are required");

            OtpPurpose purpose = parsePurpose(req.getPurpose());

            // Validate OTP
            boolean valid = otpService.verifyOtp(email, otp, purpose);
            if (!valid) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                                     .body(OtpResponse.err("Invalid or expired OTP. Please request a new one."));
            }

            // Find user
            User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

            if (purpose == OtpPurpose.LOGIN) {
                // Final login checks
                if (!user.isActive())
                    return bad("Account is deactivated");
                if (user.getVerificationStatus() == VerificationStatus.VERIFICATION_PENDING)
                    return bad("Email not verified");

                // Generate JWT
                UserDetails ud = userService.loadUserByUsername(user.getUsername());
                String token   = jwtUtil.generateToken(ud);

                OtpResponse resp = OtpResponse.ok("Login successful");
                resp.setToken(token);
                resp.setRole(user.getRole());
                resp.setUserId(user.getId());
                resp.setCustomId(user.getCustomId());
                resp.setUsername(user.getUsername());
                resp.setName(user.getName());
                resp.setEmail(user.getEmail());
                resp.setPhone(user.getPhone());
                return ResponseEntity.ok(resp);

            } else {
                // REGISTRATION — activate account
                user.setVerificationStatus(VerificationStatus.ACTIVE);
                user.setActive(true);
                userRepo.save(user);
                return ResponseEntity.ok(
                    OtpResponse.ok("Email verified successfully! You can now log in.")
                );
            }

        } catch (Exception e) {
            return bad("Verification failed: " + e.getMessage());
        }
    }

    // ── Resend OTP ─────────────────────────────────────────────────────────

    @PostMapping("/resend-otp")
    public ResponseEntity<?> resendOtp(@RequestBody SendOtpRequest req) {
        // Delegate entirely to send-otp — same logic
        return sendOtp(req);
    }

    // ── Helpers ────────────────────────────────────────────────────────────

    private ResponseEntity<?> bad(String msg) {
        return ResponseEntity.badRequest().body(OtpResponse.err(msg));
    }

    private String normalizeEmail(String email) {
        return email == null ? null : email.trim().toLowerCase();
    }

    private OtpPurpose parsePurpose(String purpose) {
        if ("REGISTRATION".equalsIgnoreCase(purpose)) return OtpPurpose.REGISTRATION;
        return OtpPurpose.LOGIN; // default
    }

    /** Masks email for display: john.doe@gmail.com → jo***@gmail.com */
    private String maskEmail(String email) {
        if (email == null || !email.contains("@")) return "***";
        String[] parts = email.split("@");
        String local = parts[0];
        String visible = local.length() > 2 ? local.substring(0, 2) : local;
        return visible + "***@" + parts[1];
    }
}