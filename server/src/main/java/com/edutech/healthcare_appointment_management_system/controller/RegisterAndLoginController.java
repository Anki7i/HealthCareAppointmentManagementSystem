package com.edutech.healthcare_appointment_management_system.controller;
import com.edutech.healthcare_appointment_management_system.dto.*;
import com.edutech.healthcare_appointment_management_system.entity.User;
import com.edutech.healthcare_appointment_management_system.entity.User.VerificationStatus;
import com.edutech.healthcare_appointment_management_system.entity.*;
import com.edutech.healthcare_appointment_management_system.jwt.JwtUtil;
import com.edutech.healthcare_appointment_management_system.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.security.authentication.*;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
public class RegisterAndLoginController {

    @Autowired private UserService userService;
    @Autowired private AuthenticationManager authManager;
    @Autowired private JwtUtil jwtUtil;

    // ── Registration (unchanged endpoints — test compatible) ───────────────

    @PostMapping("/api/patient/register")
    public ResponseEntity<?> regPatient(@RequestBody Patient p) {
        try { return ResponseEntity.status(201).body(userService.registerPatient(p)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @PostMapping("/api/doctors/register")
    public ResponseEntity<?> regDoctor(@RequestBody Doctor d) {
        try { return ResponseEntity.status(201).body(userService.registerDoctor(d)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @PostMapping("/api/receptionist/register")
    public ResponseEntity<?> regReceptionist(@RequestBody Receptionist r) {
        try { return ResponseEntity.status(201).body(userService.registerReceptionist(r)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    // ── Login (existing — now also checks email verification) ──────────────

    @PostMapping("/api/user/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {
        try {
            authManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.getUsername(), req.getPassword()));
        } catch (BadCredentialsException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                                 .body("Invalid username or password");
        }

        User user = userService.findByUsername(req.getUsername());

        // Block login if email not yet verified
        if (user.getVerificationStatus() == VerificationStatus.VERIFICATION_PENDING) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body("EMAIL_NOT_VERIFIED: Please verify your email. " +
                      "Check your inbox or request a new OTP at /api/auth/send-otp");
        }

        if (!user.isActive()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Account is deactivated");
        }

        UserDetails ud = userService.loadUserByUsername(req.getUsername());
        String token   = jwtUtil.generateToken(ud);

        LoginResponse resp = new LoginResponse();
        resp.setToken(token);
        resp.setRole(user.getRole());
        resp.setUserId(user.getId());
        resp.setCustomId(user.getCustomId());
        resp.setUsername(user.getUsername());
        resp.setName(user.getName());
        resp.setEmail(user.getEmail());
        resp.setPhone(user.getPhone());
        return ResponseEntity.ok(resp);
    }
}