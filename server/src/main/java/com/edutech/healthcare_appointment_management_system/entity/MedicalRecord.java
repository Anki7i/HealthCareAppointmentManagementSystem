package com.edutech.healthcare_appointment_management_system.entity;
import javax.persistence.*;
import java.time.LocalDateTime;
@Entity
@Table(name = "medical_records")
public class MedicalRecord {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "patient_id") private Patient patient;
    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "doctor_id") private Doctor doctor;
    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "appointment_id") private Appointment appointment;
    private String diagnosis;
    @Column(columnDefinition = "TEXT") private String description;
    @Column(columnDefinition = "TEXT") private String medicines;
    @Column(columnDefinition = "TEXT") private String precautions;
    @Column(columnDefinition = "TEXT") private String prescription;
    @Column(columnDefinition = "TEXT") private String notes;
    private LocalDateTime recordDate;
    private boolean locked = false;
    public MedicalRecord() {}
    public Long getId() { return id; } public void setId(Long v) { this.id = v; }
    public Patient getPatient() { return patient; } public void setPatient(Patient v) { this.patient = v; }
    public Doctor getDoctor() { return doctor; } public void setDoctor(Doctor v) { this.doctor = v; }
    public Appointment getAppointment() { return appointment; } public void setAppointment(Appointment v) { this.appointment = v; }
    public String getDiagnosis() { return diagnosis; } public void setDiagnosis(String v) { this.diagnosis = v; }
    public String getDescription() { return description; } public void setDescription(String v) { this.description = v; }
    public String getMedicines() { return medicines; } public void setMedicines(String v) { this.medicines = v; }
    public String getPrecautions() { return precautions; } public void setPrecautions(String v) { this.precautions = v; }
    public String getPrescription() { return prescription; } public void setPrescription(String v) { this.prescription = v; }
    public String getNotes() { return notes; } public void setNotes(String v) { this.notes = v; }
    public LocalDateTime getRecordDate() { return recordDate; } public void setRecordDate(LocalDateTime v) { this.recordDate = v; }
    public boolean isLocked() { return locked; } public void setLocked(boolean v) { this.locked = v; }
}
