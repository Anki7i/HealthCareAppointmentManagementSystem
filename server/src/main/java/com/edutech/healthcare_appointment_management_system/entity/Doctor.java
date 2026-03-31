package com.edutech.healthcare_appointment_management_system.entity;
import com.fasterxml.jackson.annotation.JsonIgnore;
import javax.persistence.*;
import java.util.*;
@Entity
@DiscriminatorValue("DOCTOR")
public class Doctor extends User {
    private String specialty;
    private String availability;
    private Integer experience;
    @Column(columnDefinition = "TEXT") private String bio;
    private String photoUrl;
    private boolean approved = false;
    @Column(nullable = false, columnDefinition = "boolean default true") private boolean active = true;
    @OneToMany(mappedBy = "doctor", cascade = CascadeType.ALL, fetch = FetchType.LAZY) @JsonIgnore
    private Set<Appointment> appointments = new HashSet<>();
    @OneToMany(mappedBy = "doctor", cascade = CascadeType.ALL, fetch = FetchType.LAZY) @JsonIgnore
    private Set<MedicalRecord> medicalRecords = new HashSet<>();
    @OneToMany(mappedBy = "doctor", cascade = CascadeType.ALL, fetch = FetchType.EAGER, orphanRemoval = true)
    private List<DoctorAvailability> availabilitySlots = new ArrayList<>();
    public Doctor() { this.setRole("DOCTOR"); }
    public String getSpecialty() { return specialty; } public void setSpecialty(String v) { this.specialty = v; }
    public String getAvailability() { return availability; } public void setAvailability(String v) { this.availability = v; }
    public Integer getExperience() { return experience; } public void setExperience(Integer v) { this.experience = v; }
    public String getBio() { return bio; } public void setBio(String v) { this.bio = v; }
    public String getPhotoUrl() { return photoUrl; } public void setPhotoUrl(String v) { this.photoUrl = v; }
    public boolean isApproved() { return approved; } public void setApproved(boolean v) { this.approved = v; }
    public boolean isActive() { return active; } public void setActive(boolean v) { this.active = v; }
    public Set<Appointment> getAppointments() { return appointments; } public void setAppointments(Set<Appointment> v) { this.appointments = v; }
    public Set<MedicalRecord> getMedicalRecords() { return medicalRecords; } public void setMedicalRecords(Set<MedicalRecord> v) { this.medicalRecords = v; }
    public List<DoctorAvailability> getAvailabilitySlots() { return availabilitySlots; } public void setAvailabilitySlots(List<DoctorAvailability> v) { this.availabilitySlots = v; }
}