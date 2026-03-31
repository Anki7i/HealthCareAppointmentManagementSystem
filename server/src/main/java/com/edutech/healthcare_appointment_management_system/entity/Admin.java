package com.edutech.healthcare_appointment_management_system.entity;
import javax.persistence.*;
@Entity @DiscriminatorValue("ADMIN")
public class Admin extends User {
    private String adminCode;
    public Admin() { this.setRole("ADMIN"); }
    public String getAdminCode() { return adminCode; } public void setAdminCode(String v) { this.adminCode = v; }
}