package com.edutech.healthcare_appointment_management_system.entity;
import com.fasterxml.jackson.annotation.JsonIgnore;
import javax.persistence.*;
import java.util.HashSet;
import java.util.Set;
@Entity
@DiscriminatorValue("PATIENT")
public class Patient extends User {
    private Integer age;
    private String gender;
    private String address;
    private String bloodGroup;
    private String emergencyContact;
    @OneToMany(mappedBy = "patient", cascade = CascadeType.ALL, fetch = FetchType.LAZY) @JsonIgnore
    private Set<MedicalRecord> medicalRecords = new HashSet<>();
    @OneToMany(mappedBy = "patient", cascade = CascadeType.ALL, fetch = FetchType.LAZY) @JsonIgnore
    private Set<Appointment> appointments = new HashSet<>();
    public Patient() { this.setRole("PATIENT"); }
    public Integer getAge() { return age; } public void setAge(Integer v) { this.age = v; }
    public String getGender() { return gender; } public void setGender(String v) { this.gender = v; }
    public String getAddress() { return address; } public void setAddress(String v) { this.address = v; }
    public String getBloodGroup() { return bloodGroup; } public void setBloodGroup(String v) { this.bloodGroup = v; }
    public String getEmergencyContact() { return emergencyContact; } public void setEmergencyContact(String v) { this.emergencyContact = v; }
    public Set<MedicalRecord> getMedicalRecords() { return medicalRecords; } public void setMedicalRecords(Set<MedicalRecord> v) { this.medicalRecords = v; }
    public Set<Appointment> getAppointments() { return appointments; } public void setAppointments(Set<Appointment> v) { this.appointments = v; }
}