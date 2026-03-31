package com.edutech.healthcare_appointment_management_system.service;
import com.edutech.healthcare_appointment_management_system.entity.*;
import com.edutech.healthcare_appointment_management_system.repository.*;
import com.edutech.healthcare_appointment_management_system.util.IdGeneratorUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;

@Service
public class AppointmentService {

    @Autowired private AppointmentRepository apptRepo;
    @Autowired private PatientRepository patientRepo;
    @Autowired private DoctorRepository doctorRepo;

    @Transactional
    public Appointment scheduleAppointment(Long patientId, Long doctorId, Date time) {
        if (time.before(new Date())) throw new RuntimeException("Appointment must be in the future");
        Patient patient = patientRepo.findById(patientId)
                .orElseThrow(() -> new RuntimeException("Patient not found: " + patientId));
        Doctor doctor = doctorRepo.findById(doctorId)
                .orElseThrow(() -> new RuntimeException("Doctor not found: " + doctorId));
        if (!apptRepo.findOverlapping(doctorId, time).isEmpty())
            throw new RuntimeException("Doctor already has an appointment at this time");
        Appointment a = new Appointment();
        a.setPatient(patient); a.setDoctor(doctor);
        a.setAppointmentTime(time); a.setStatus("SCHEDULED");
        Appointment saved = apptRepo.save(a);
        saved.setAppointmentId(IdGeneratorUtil.generateAppointmentId(saved.getId()));
        return apptRepo.save(saved);
    }

    /** Receptionist can book by username names instead of raw IDs */
    @Transactional
    public Appointment scheduleByNames(String patientUsername, String doctorUsername, Date time) {
        if (time.before(new Date())) throw new RuntimeException("Appointment must be in the future");
        Patient patient = patientRepo.findByUsername(patientUsername)
                .orElseThrow(() -> new RuntimeException("Patient not found with username: " + patientUsername));
        Doctor doctor = doctorRepo.findByUsername(doctorUsername)
                .orElseThrow(() -> new RuntimeException("Doctor not found with username: " + doctorUsername));
        if (!apptRepo.findOverlapping(doctor.getId(), time).isEmpty())
            throw new RuntimeException("Doctor already has an appointment at this time");
        Appointment a = new Appointment();
        a.setPatient(patient); a.setDoctor(doctor);
        a.setAppointmentTime(time); a.setStatus("SCHEDULED");
        Appointment saved = apptRepo.save(a);
        saved.setAppointmentId(IdGeneratorUtil.generateAppointmentId(saved.getId()));
        return apptRepo.save(saved);
    }

    public List<Appointment> getByPatient(Long patientId) {
        return apptRepo.findByPatientIdOrderByAppointmentTimeDesc(patientId);
    }
    public List<Appointment> getByDoctor(Long doctorId) {
        return apptRepo.findByDoctorIdOrderByAppointmentTimeDesc(doctorId);
    }
    public List<Appointment> getAll() { return apptRepo.findAll(); }

    @Transactional
    public Appointment reschedule(Long apptId, Date newTime) {
        if (newTime.before(new Date())) throw new RuntimeException("Must be future date");
        Appointment a = apptRepo.findById(apptId)
                .orElseThrow(() -> new RuntimeException("Appointment not found: " + apptId));
        a.setAppointmentTime(newTime); a.setStatus("RESCHEDULED");
        return apptRepo.save(a);
    }

    @Transactional
    public Appointment updateStatus(Long apptId, String status, String consultationNotes) {
        Appointment a = apptRepo.findById(apptId)
                .orElseThrow(() -> new RuntimeException("Appointment not found: " + apptId));
        a.setStatus(status);
        if (consultationNotes != null) a.setConsultationNotes(consultationNotes);
        return apptRepo.save(a);
    }

    public void cancel(Long apptId) {
        apptRepo.findById(apptId).ifPresent(a -> { a.setStatus("CANCELLED"); apptRepo.save(a); });
    }

    public Appointment getById(Long id) {
        return apptRepo.findById(id).orElseThrow(() -> new RuntimeException("Not found: " + id));
    }

    /** Stats for admin dashboard */
    public Map<String, Long> getStatusCounts() {
        Map<String, Long> counts = new LinkedHashMap<>();
        List<Appointment> all = getAll();
        counts.put("SCHEDULED",   all.stream().filter(a -> "SCHEDULED".equals(a.getStatus())).count());
        counts.put("COMPLETED",   all.stream().filter(a -> "COMPLETED".equals(a.getStatus())).count());
        counts.put("RESCHEDULED", all.stream().filter(a -> "RESCHEDULED".equals(a.getStatus())).count());
        counts.put("CANCELLED",   all.stream().filter(a -> "CANCELLED".equals(a.getStatus())).count());
        counts.put("MISSED",      all.stream().filter(a -> "MISSED".equals(a.getStatus())).count());
        return counts;
    }
}