package com.edutech.healthcare_appointment_management_system.controller;
import com.edutech.healthcare_appointment_management_system.dto.*;
import com.edutech.healthcare_appointment_management_system.entity.*;
import com.edutech.healthcare_appointment_management_system.service.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController
@RequestMapping("/api/patient")
public class PatientController {
    @Autowired private DoctorService doctorService;
    @Autowired private AppointmentService apptService;
    @Autowired private MedicalRecordService recordService;
    // SECTION 2: Returns only active + approved doctors, supports search
    @GetMapping("/doctors")
    public ResponseEntity<List<Doctor>> getDoctors(@RequestParam(required=false) String search){
        return ResponseEntity.ok(doctorService.searchDoctors(search));
    }
    @GetMapping("/doctors/{id}/availability")
    public ResponseEntity<?> getDoctorAvailability(@PathVariable Long id){
        return ResponseEntity.ok(doctorService.getAvailabilitySlots(id));
    }
    @PostMapping("/appointment")
    public ResponseEntity<?> schedule(@RequestParam Long patientId, @RequestParam Long doctorId,
                                       @RequestBody TimeDto dto){
        try{return ResponseEntity.ok(apptService.scheduleAppointment(patientId,doctorId,dto.getTime()));}
        catch(Exception e){return ResponseEntity.badRequest().body(e.getMessage());}
    }
    @GetMapping("/appointments")
    public ResponseEntity<List<Appointment>> getAppointments(@RequestParam Long patientId){
        return ResponseEntity.ok(apptService.getByPatient(patientId));
    }
    @GetMapping("/appointments-history")
    public ResponseEntity<List<Appointment>> getHistory(@RequestParam Long patientId){
        return ResponseEntity.ok(apptService.getByPatient(patientId));
    }
    @PutMapping("/appointments/{id}/cancel")
    public ResponseEntity<?> cancel(@PathVariable Long id){
        try{apptService.cancel(id);return ResponseEntity.ok("Cancelled");}
        catch(Exception e){return ResponseEntity.badRequest().body(e.getMessage());}
    }
    @GetMapping("/medicalrecords")
    public ResponseEntity<List<MedicalRecord>> getRecords(@RequestParam Long patientId){
        return ResponseEntity.ok(recordService.getByPatient(patientId));
    }
}