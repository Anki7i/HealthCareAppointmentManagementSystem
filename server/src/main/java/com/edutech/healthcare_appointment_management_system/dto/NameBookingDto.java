package com.edutech.healthcare_appointment_management_system.dto;
import com.fasterxml.jackson.annotation.JsonFormat;
import java.util.Date;
public class NameBookingDto {
    private String patientUsername;   // resolve to patient ID
    private String doctorUsername;    // resolve to doctor ID
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd HH:mm:ss")
    private Date time;
    public NameBookingDto() {}
    public String getPatientUsername() { return patientUsername; }
    public void setPatientUsername(String p) { this.patientUsername = p; }
    public String getDoctorUsername() { return doctorUsername; }
    public void setDoctorUsername(String d) { this.doctorUsername = d; }
    public Date getTime() { return time; }
    public void setTime(Date t) { this.time = t; }
}