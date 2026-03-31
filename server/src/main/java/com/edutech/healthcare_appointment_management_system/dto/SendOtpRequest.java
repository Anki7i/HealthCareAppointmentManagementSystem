package com.edutech.healthcare_appointment_management_system.dto;

public class SendOtpRequest {
    private String email;
    private String purpose; // "LOGIN" or "REGISTRATION"

    public SendOtpRequest() {}
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPurpose() { return purpose; }
    public void setPurpose(String purpose) { this.purpose = purpose; }
}
