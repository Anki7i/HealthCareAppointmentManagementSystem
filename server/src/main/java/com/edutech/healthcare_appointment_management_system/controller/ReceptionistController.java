package com.edutech.healthcare_appointment_management_system.controller;

import com.edutech.healthcare_appointment_management_system.dto.NameBookingDto;
import com.edutech.healthcare_appointment_management_system.dto.TimeDto;
import com.edutech.healthcare_appointment_management_system.entity.*;
import com.edutech.healthcare_appointment_management_system.repository.DoctorRepository;
import com.edutech.healthcare_appointment_management_system.repository.PatientRepository;
import com.edutech.healthcare_appointment_management_system.service.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/receptionist")
public class ReceptionistController {

    @Autowired private AppointmentService apptService;
    @Autowired private UserService userService;
    @Autowired private MedicalRecordService recordService;
    @Autowired private DoctorService doctorService;
    @Autowired private PatientRepository patientRepo;
    @Autowired private DoctorRepository doctorRepo;

    // ── Appointments ───────────────────────────────────────────────────────

    @GetMapping("/appointments")
    public ResponseEntity<List<Appointment>> getAll() {
        return ResponseEntity.ok(apptService.getAll());
    }

    /** Legacy ID-based booking — kept for test compatibility */
    @PostMapping("/appointment")
    public ResponseEntity<?> scheduleById(@RequestParam Long patientId,
                                           @RequestParam Long doctorId,
                                           @RequestBody TimeDto dto) {
        try {
            return ResponseEntity.ok(apptService.scheduleAppointment(patientId, doctorId, dto.getTime()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /** Name-based booking */
    @PostMapping("/appointment-by-name")
    public ResponseEntity<?> scheduleByName(@RequestBody NameBookingDto dto) {
        try {
            return ResponseEntity.ok(
                apptService.scheduleByNames(dto.getPatientUsername(), dto.getDoctorUsername(), dto.getTime()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/appointment-reschedule/{id}")
    public ResponseEntity<?> reschedule(@PathVariable Long id, @RequestBody TimeDto dto) {
        try {
            return ResponseEntity.ok(apptService.reschedule(id, dto.getTime()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // ── Search ─────────────────────────────────────────────────────────────

    @GetMapping("/search/patients")
    public ResponseEntity<List<Patient>> searchPatients(@RequestParam(defaultValue = "") String q) {
        if (q.length() < 2) return ResponseEntity.ok(List.of());
        return ResponseEntity.ok(patientRepo.searchPatients(q));
    }

    @GetMapping("/search/doctors")
    public ResponseEntity<Object> searchDoctors(@RequestParam(defaultValue = "") String q) {
        if (q.length() < 2) return ResponseEntity.ok(doctorService.getActiveDoctors());
        return ResponseEntity.ok(doctorService.searchActiveDoctors(q));
    }

    // ── Patient Registration ───────────────────────────────────────────────

    @PostMapping("/register-patient")
    public ResponseEntity<?> registerPatient(@RequestBody Patient patient) {
        try {
            return ResponseEntity.ok(userService.registerPatient(patient));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/appointments/{appointmentId}/records")
    public ResponseEntity<?> getRecordsForAppointment(@PathVariable Long appointmentId) {
        try {
            Appointment appt = apptService.getById(appointmentId);
            if (!"COMPLETED".equals(appt.getStatus())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Medical records are only accessible for COMPLETED appointments");
            }
            List<MedicalRecord> records = recordService.getByAppointment(appointmentId);
            return ResponseEntity.ok(records);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/patients/{patientId}/medical-records")
    public ResponseEntity<?> getPatientMedicalRecords(@PathVariable Long patientId) {
        try {
            // Get all appointments for this patient
            List<Appointment> completedAppts = apptService.getByPatient(patientId)
                .stream()
                .filter(a -> "COMPLETED".equals(a.getStatus()))
                .collect(Collectors.toList());

            if (completedAppts.isEmpty()) {
                return ResponseEntity.ok(List.of());
            }

            // Collect record IDs from completed appointments
            List<Long> completedApptIds = completedAppts.stream()
                .map(Appointment::getId)
                .collect(Collectors.toList());

            // Get all records for this patient, keep only those from completed appointments
            List<MedicalRecord> records = recordService.getByPatient(patientId)
                .stream()
                .filter(r -> r.getAppointment() != null
                          && completedApptIds.contains(r.getAppointment()))
                .collect(Collectors.toList());

            return ResponseEntity.ok(records);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /** Legacy alias — kept for backward compat */
    @GetMapping("/patients/{patientId}/records")
    public ResponseEntity<?> getPatientRecordsLegacy(@PathVariable Long patientId) {
        return getPatientMedicalRecords(patientId);
    }
}