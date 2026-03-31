package com.edutech.healthcare_appointment_management_system;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * HealthCare HMS — Main Application Entry Point
 *
 * @EnableScheduling — enables OTP cleanup job (runs every 15 min)
 * @EnableAsync      — enables async email sending via @Async in EmailService
 */
@SpringBootApplication
@EnableScheduling
@EnableAsync
public class HealthcareAppointmentManagementSystemApplication {
    public static void main(String[] args) {
        SpringApplication.run(HealthcareAppointmentManagementSystemApplication.class, args);
        System.out.println("╔══════════════════════════════════════════════════╗");
        System.out.println("║         HealthCare HMS — Running Successfully   ║");
        System.out.println("╠══════════════════════════════════════════════════╣");
        System.out.println("║  OTP Mode: DEV (console) — edit MailConfig.java ║");
        System.out.println("║  API Base: http://localhost:8080                 ║");
        System.out.println("╚══════════════════════════════════════════════════╝");
    }
}