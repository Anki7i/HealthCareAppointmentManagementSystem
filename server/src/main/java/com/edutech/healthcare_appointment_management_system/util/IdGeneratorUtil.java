package com.edutech.healthcare_appointment_management_system.util;
import org.springframework.stereotype.Component;
@Component
public class IdGeneratorUtil {
    public static String generatePatientId(long id){return String.format("PAT-%04d",id);}
    public static String generateDoctorId(long id){return String.format("DOC-%04d",id);}
    public static String generateReceptionistId(long id){return String.format("REC-%04d",id);}
    public static String generateAdminId(long id){return String.format("ADM-%04d",id);}
    public static String generateAppointmentId(long id){return String.format("APT-%05d",id);}
}