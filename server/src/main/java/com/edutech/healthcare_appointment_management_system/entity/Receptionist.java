package com.edutech.healthcare_appointment_management_system.entity;
import javax.persistence.*;
@Entity @DiscriminatorValue("RECEPTIONIST")
public class Receptionist extends User {
    private String deskInfo;
    private String department;
    private String shift;
    public Receptionist() { this.setRole("RECEPTIONIST"); }
    public String getDeskInfo() { return deskInfo; } public void setDeskInfo(String v) { this.deskInfo = v; }
    public String getDepartment() { return department; } public void setDepartment(String v) { this.department = v; }
    public String getShift() { return shift; } public void setShift(String v) { this.shift = v; }
}