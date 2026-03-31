package com.edutech.healthcare_appointment_management_system.controller;
import com.edutech.healthcare_appointment_management_system.dto.*;
import com.edutech.healthcare_appointment_management_system.entity.*;
import com.edutech.healthcare_appointment_management_system.service.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/doctor")
public class DoctorController {

    @Autowired private AppointmentService apptService;
    @Autowired private DoctorService doctorService;
    @Autowired private MedicalRecordService recordService;

    @GetMapping("/appointments")
    public ResponseEntity<List<Appointment>> getAppointments(@RequestParam Long doctorId) {
        return ResponseEntity.ok(apptService.getByDoctor(doctorId));
    }

    @PutMapping("/appointments/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id,
                                           @RequestParam String status,
                                           @RequestParam(required = false) String consultationNotes) {
        try { return ResponseEntity.ok(apptService.updateStatus(id, status, consultationNotes)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    // ── Medical Records ────────────────────────────────────────────────────

    @PostMapping("/medical-records")
    public ResponseEntity<?> addRecord(@RequestParam Long doctorId, @RequestBody MedicalRecordDto dto) {
        try { return ResponseEntity.ok(recordService.createRecord(doctorId, dto)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @PutMapping("/medical-records/{id}")
    public ResponseEntity<?> updateRecord(@PathVariable Long id, @RequestBody MedicalRecordDto dto) {
        try { return ResponseEntity.ok(recordService.updateRecord(id, dto)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @GetMapping("/medical-records")
    public ResponseEntity<List<MedicalRecord>> getMyRecords(@RequestParam Long doctorId) {
        return ResponseEntity.ok(recordService.getByDoctor(doctorId));
    }

    /** Doctor can view full patient history — filtered to their completed appointments */
    @GetMapping("/patient-records/{patientId}")
    public ResponseEntity<List<MedicalRecord>> getPatientHistory(@PathVariable Long patientId) {
        return ResponseEntity.ok(recordService.getByPatient(patientId));
    }

    // ── Availability ───────────────────────────────────────────────────────

    @PostMapping("/availability")
    public ResponseEntity<Doctor> updateAvailability(@RequestParam Long doctorId,
                                                      @RequestParam String availability) {
        return ResponseEntity.ok(doctorService.updateAvailability(doctorId, availability));
    }

    @PostMapping("/availability-slots")
    public ResponseEntity<?> updateSlots(@RequestParam Long doctorId,
                                          @RequestBody List<AvailabilitySlotDto> slots) {
        return ResponseEntity.ok(doctorService.updateAvailabilitySlots(doctorId, slots));
    }

    @GetMapping("/availability-slots")
    public ResponseEntity<?> getSlots(@RequestParam Long doctorId) {
        return ResponseEntity.ok(doctorService.getAvailabilitySlots(doctorId));
    }

    @GetMapping("/profile")
    public ResponseEntity<Doctor> getProfile(@RequestParam Long doctorId) {
        return ResponseEntity.ok(doctorService.getDoctorById(doctorId));
    }
}