package com.edutech.healthcare_appointment_management_system.dto;
public class MedicalRecordDto {
    private Long patientId;
    private Long appointmentId;
    private String diagnosis;
    private String description;
    private String medicines;
    private String precautions;
    private String prescription;
    private String notes;
    public MedicalRecordDto(){}
    public Long getPatientId(){return patientId;} public void setPatientId(Long v){this.patientId=v;}
    public Long getAppointmentId(){return appointmentId;} public void setAppointmentId(Long v){this.appointmentId=v;}
    public String getDiagnosis(){return diagnosis;} public void setDiagnosis(String v){this.diagnosis=v;}
    public String getDescription(){return description;} public void setDescription(String v){this.description=v;}
    public String getMedicines(){return medicines;} public void setMedicines(String v){this.medicines=v;}
    public String getPrecautions(){return precautions;} public void setPrecautions(String v){this.precautions=v;}
    public String getPrescription(){return prescription;} public void setPrescription(String v){this.prescription=v;}
    public String getNotes(){return notes;} public void setNotes(String v){this.notes=v;}
}

