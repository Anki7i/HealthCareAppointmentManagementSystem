package com.edutech.healthcare_appointment_management_system.controller;
import com.edutech.healthcare_appointment_management_system.entity.*;
import com.edutech.healthcare_appointment_management_system.repository.*;
import com.edutech.healthcare_appointment_management_system.service.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired private UserRepository userRepo;
    @Autowired private PatientRepository patientRepo;
    @Autowired private DoctorRepository doctorRepo;
    @Autowired private AdminRepository adminRepo;
    @Autowired private AppointmentService apptService;
    @Autowired private DoctorService doctorService;
    @Autowired private UserService userService;
    @Autowired private MedicalRecordService recordService;

    @Value("${admin.setup.key:HMS_SETUP_2024}")
    private String setupKey;

    // ── Admin Registration ─────────────────────────────────────────────────

    @PostMapping("/bootstrap")
    public ResponseEntity<?> bootstrapAdmin(
            @RequestHeader(value = "X-Setup-Key", required = false) String key,
            @RequestBody Admin admin) {
        if (key == null || !key.equals(setupKey))
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Invalid setup key");
        if (adminRepo.count() > 0)
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Admin already exists");
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(userService.registerAdmin(admin));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/register-admin")
    public ResponseEntity<?> registerAdmin(@RequestBody Admin admin) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(userService.registerAdmin(admin));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // ── Data Retrieval ─────────────────────────────────────────────────────

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() { return ResponseEntity.ok(userRepo.findAll()); }

    @GetMapping("/patients")
    public ResponseEntity<?> getAllPatients() { return ResponseEntity.ok(patientRepo.findAll()); }

    @GetMapping("/doctors")
    public ResponseEntity<?> getAllDoctors() { return ResponseEntity.ok(doctorRepo.findAll()); }

    @GetMapping("/appointments")
    public ResponseEntity<?> getAllAppointments() { return ResponseEntity.ok(apptService.getAll()); }

    @GetMapping("/medical-records")
    public ResponseEntity<?> getAllRecords() { return ResponseEntity.ok(recordService.getAll()); }

    // ── Doctor Management ──────────────────────────────────────────────────

    @PutMapping("/doctors/{id}/approve")
    public ResponseEntity<?> approve(@PathVariable Long id) {
        try { return ResponseEntity.ok(doctorService.approveDoctor(id)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @PutMapping("/doctors/{id}/reject")
    public ResponseEntity<?> rejectDoctor(@PathVariable Long id) {
        try {
            Doctor d = doctorService.getDoctorById(id);
            d.setApproved(false);
            d.setActive(false);
            // save via repo directly since DoctorService exposes getDoctorById
            return ResponseEntity.ok(doctorRepo.save(d));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // ── User Activate / Deactivate — FIX: return updated user ─────────────

    @PutMapping("/users/{id}/deactivate")
    public ResponseEntity<?> deactivate(@PathVariable Long id) {
        try {
            userService.deactivateUser(id);
            // Return the updated user so frontend reflects immediately
            User updated = userService.findById(id);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/users/{id}/activate")
    public ResponseEntity<?> activate(@PathVariable Long id) {
        try {
            userService.activateUser(id);
            User updated = userService.findById(id);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // ── Advanced Stats for Dashboard ───────────────────────────────────────

    @GetMapping("/stats")
    public ResponseEntity<?> getStats() {
        Map<String, Object> stats = new LinkedHashMap<>();

        long totalPatients   = patientRepo.count();
        long totalDoctors    = doctorRepo.count();
        long totalUsers      = userRepo.count();
        long activeUsers     = userRepo.countActiveUsers();
        long inactiveUsers   = userRepo.countInactiveUsers();
        long approvedDoctors = doctorRepo.countApprovedActive();
        long pendingDoctors  = doctorRepo.countPendingApproval();

        List<Appointment> allAppts = apptService.getAll();
        Map<String, Long> apptCounts = apptService.getStatusCounts();

        stats.put("totalUsers",      totalUsers);
        stats.put("totalPatients",   totalPatients);
        stats.put("totalDoctors",    totalDoctors);
        stats.put("activeUsers",     activeUsers);
        stats.put("inactiveUsers",   inactiveUsers);
        stats.put("approvedDoctors", approvedDoctors);
        stats.put("pendingDoctors",  pendingDoctors);
        stats.put("totalAppointments",       allAppts.size());
        stats.put("scheduledAppointments",   apptCounts.getOrDefault("SCHEDULED", 0L));
        stats.put("completedAppointments",   apptCounts.getOrDefault("COMPLETED", 0L));
        stats.put("rescheduledAppointments", apptCounts.getOrDefault("RESCHEDULED", 0L));
        stats.put("cancelledAppointments",   apptCounts.getOrDefault("CANCELLED", 0L));
        stats.put("missedAppointments",      apptCounts.getOrDefault("MISSED", 0L));

        // Specialty distribution
        Map<String, Long> specialtyDist = doctorRepo.findAll().stream()
                .filter(d -> d.getSpecialty() != null)
                .collect(Collectors.groupingBy(Doctor::getSpecialty, Collectors.counting()));
        stats.put("specialtyDistribution", specialtyDist);

        return ResponseEntity.ok(stats);
    }
}