package com.edutech.healthcare_appointment_management_system.controller;
import com.edutech.healthcare_appointment_management_system.dto.ProfileUpdateDto;
import com.edutech.healthcare_appointment_management_system.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
@RestController
@RequestMapping("/api/profile")
public class ProfileController {
    @Autowired private UserService userService;
    @GetMapping("/{userId}")
    public ResponseEntity<?> getProfile(@PathVariable Long userId){
        var u=userService.findById(userId);
        if(u==null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(u);
    }
    @PutMapping("/{userId}")
    public ResponseEntity<?> updateProfile(@PathVariable Long userId, @RequestBody ProfileUpdateDto dto){
        try{return ResponseEntity.ok(userService.updateProfile(userId,dto));}
        catch(Exception e){return ResponseEntity.badRequest().body(e.getMessage());}
    }
}