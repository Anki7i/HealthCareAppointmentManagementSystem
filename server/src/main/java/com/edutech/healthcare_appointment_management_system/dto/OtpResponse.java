package com.edutech.healthcare_appointment_management_system.dto;

public class OtpResponse {
    private boolean success;
    private String message;
    private int expiresInMinutes;
    // Only populated on successful LOGIN verification:
    private String token;
    private String role;
    private Long userId;
    private String customId;
    private String username;
    private String name;
    private String email;
    private String phone;

    public OtpResponse() {}

    public static OtpResponse ok(String message) {
        OtpResponse r = new OtpResponse();
        r.success = true; r.message = message; return r;
    }
    public static OtpResponse err(String message) {
        OtpResponse r = new OtpResponse();
        r.success = false; r.message = message; return r;
    }

    public boolean isSuccess() { return success; }
    public void setSuccess(boolean s) { this.success = s; }
    public String getMessage() { return message; }
    public void setMessage(String m) { this.message = m; }
    public int getExpiresInMinutes() { return expiresInMinutes; }
    public void setExpiresInMinutes(int e) { this.expiresInMinutes = e; }
    public String getToken() { return token; }
    public void setToken(String t) { this.token = t; }
    public String getRole() { return role; }
    public void setRole(String r) { this.role = r; }
    public Long getUserId() { return userId; }
    public void setUserId(Long u) { this.userId = u; }
    public String getCustomId() { return customId; }
    public void setCustomId(String c) { this.customId = c; }
    public String getUsername() { return username; }
    public void setUsername(String u) { this.username = u; }
    public String getName() { return name; }
    public void setName(String n) { this.name = n; }
    public String getEmail() { return email; }
    public void setEmail(String e) { this.email = e; }
    public String getPhone() { return phone; }
    public void setPhone(String p) { this.phone = p; }
}