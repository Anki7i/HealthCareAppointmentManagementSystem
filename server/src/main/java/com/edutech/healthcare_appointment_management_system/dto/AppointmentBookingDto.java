package com.edutech.healthcare_appointment_management_system.dto;
import com.fasterxml.jackson.annotation.JsonFormat;
import java.util.Date;
public class AppointmentBookingDto {
    private Long patientId;
    private Long doctorId;
    private String patientName;
    private String doctorName;
    @JsonFormat(shape=JsonFormat.Shape.STRING,pattern="yyyy-MM-dd HH:mm:ss")
    private Date appointmentTime;
    private String reason;
    public AppointmentBookingDto(){}
    public Long getPatientId(){return patientId;} public void setPatientId(Long v){this.patientId=v;}
    public Long getDoctorId(){return doctorId;} public void setDoctorId(Long v){this.doctorId=v;}
    public String getPatientName(){return patientName;} public void setPatientName(String v){this.patientName=v;}
    public String getDoctorName(){return doctorName;} public void setDoctorName(String v){this.doctorName=v;}
    public Date getAppointmentTime(){return appointmentTime;} public void setAppointmentTime(Date v){this.appointmentTime=v;}
    public String getReason(){return reason;} public void setReason(String v){this.reason=v;}
}

