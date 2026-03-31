package com.edutech.healthcare_appointment_management_system.service;

import com.edutech.healthcare_appointment_management_system.config.MailConfig;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import javax.mail.internet.MimeMessage;
import java.time.Year;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Async
    public void sendOtpEmail(String toEmail,
                             String recipientName,
                             String otp,
                             String purpose) {

        if (MailConfig.DEV_MODE) {
            System.out.println("──────────────── OTP (DEV MODE) ────────────────");
            System.out.println("To       : " + toEmail);
            System.out.println("Purpose  : " + purpose);
            System.out.println("OTP      : " + otp);
            System.out.println("Valid For: " + MailConfig.OTP_VALID_MINUTES + " minutes");
            System.out.println("────────────────────────────────────────────────");
            return;
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom("noreply@healthcarehms.com", MailConfig.APP_NAME);
            helper.setTo(toEmail);

            String subject =
                    "LOGIN".equalsIgnoreCase(purpose)
                            ? "[" + MailConfig.APP_NAME + "] Login OTP"
                            : "[" + MailConfig.APP_NAME + "] Email Verification OTP";

            helper.setSubject(subject);
            helper.setText(buildHtml(recipientName, otp, purpose), true);

            mailSender.send(message);

        } catch (Exception e) {
            System.err.println("[EmailService] Email failed: " + e.getMessage());
        }
    }

    private String buildHtml(String name, String otp, String purpose) {

        String action =
                "LOGIN".equalsIgnoreCase(purpose)
                        ? "sign in to your account"
                        : "verify your email and activate your account";

        return "<!DOCTYPE html>"
                + "<html><head><meta charset='UTF-8'>"
                + "<style>"
                + "body{font-family:Arial;background:#f4f6f9;padding:20px;}"
                + ".card{max-width:520px;margin:auto;background:#ffffff;"
                + "border-radius:12px;box-shadow:0 4px 12px rgba(0,0,0,.1);}"
                + ".header{background:#1e40af;color:#fff;padding:24px;text-align:center;}"
                + ".body{padding:24px;color:#334155;}"
                + ".otp{font-size:36px;font-weight:bold;letter-spacing:8px;color:#1e40af;"
                + "padding:16px;background:#eef2ff;text-align:center;border-radius:10px;}"
                + "</style></head><body>"
                + "<div class='card'>"
                + "<div class='header'><h2>" + MailConfig.APP_NAME + "</h2></div>"
                + "<div class='body'>"
                + "<p>Hello " + (name == null || name.isBlank() ? "User" : name) + ",</p>"
                + "<p>Please use the OTP below to " + action + ".</p>"
                + "<div class='otp'>" + otp + "</div>"
                + "<p>This OTP expires in " + MailConfig.OTP_VALID_MINUTES + " minutes.</p>"
                + "<p>If you didn’t request this, ignore this email.</p>"
                + "</div>"
                + "<div style='text-align:center;font-size:12px;color:#94a3b8;padding:12px;'>"
                + "© " + Year.now().getValue() + " " + MailConfig.APP_NAME
                + "</div></div></body></html>";
    }
}