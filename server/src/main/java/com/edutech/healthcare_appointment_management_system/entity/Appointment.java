package com.edutech.healthcare_appointment_management_system.entity;
import javax.persistence.*;
import java.util.Date;
@Entity
@Table(name = "appointments")
public class Appointment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(unique = true) private String appointmentId;
    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "patient_id") private Patient patient;
    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "doctor_id") private Doctor doctor;
    @Temporal(TemporalType.TIMESTAMP) private Date appointmentTime;
    private String status;
    private String notes;
    private String consultationNotes;
    private String reason;
    public Appointment() {}
    public Long getId() { return id; } public void setId(Long v) { this.id = v; }
    public String getAppointmentId() { return appointmentId; } public void setAppointmentId(String v) { this.appointmentId = v; }
    public Patient getPatient() { return patient; } public void setPatient(Patient v) { this.patient = v; }
    public Doctor getDoctor() { return doctor; } public void setDoctor(Doctor v) { this.doctor = v; }
    public Date getAppointmentTime() { return appointmentTime; } public void setAppointmentTime(Date v) { this.appointmentTime = v; }
    public String getStatus() { return status; } public void setStatus(String v) { this.status = v; }
    public String getNotes() { return notes; } public void setNotes(String v) { this.notes = v; }
    public String getConsultationNotes() { return consultationNotes; } public void setConsultationNotes(String v) { this.consultationNotes = v; }
    public String getReason() { return reason; } public void setReason(String v) { this.reason = v; }
}