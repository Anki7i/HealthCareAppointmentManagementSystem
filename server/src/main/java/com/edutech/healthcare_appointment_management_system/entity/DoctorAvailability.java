package com.edutech.healthcare_appointment_management_system.entity;
import com.fasterxml.jackson.annotation.JsonIgnore;
import javax.persistence.*;
@Entity
@Table(name = "doctor_availability")
public class DoctorAvailability {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "doctor_id") @JsonIgnore private Doctor doctor;
    private String dayOfWeek;
    private String startTime;
    private String endTime;
    public DoctorAvailability() {}
    public Long getId() { return id; } public void setId(Long v) { this.id = v; }
    public Doctor getDoctor() { return doctor; } public void setDoctor(Doctor v) { this.doctor = v; }
    public String getDayOfWeek() { return dayOfWeek; } public void setDayOfWeek(String v) { this.dayOfWeek = v; }
    public String getStartTime() { return startTime; } public void setStartTime(String v) { this.startTime = v; }
    public String getEndTime() { return endTime; } public void setEndTime(String v) { this.endTime = v; }
}