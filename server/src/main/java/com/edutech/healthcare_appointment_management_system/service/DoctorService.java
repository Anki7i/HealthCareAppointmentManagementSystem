package com.edutech.healthcare_appointment_management_system.service;

import com.edutech.healthcare_appointment_management_system.dto.AvailabilitySlotDto;
import com.edutech.healthcare_appointment_management_system.entity.*;
import com.edutech.healthcare_appointment_management_system.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DoctorService {

    @Autowired
    private DoctorRepository doctorRepo;

    @Autowired
    private DoctorAvailabilityRepository availRepo;

    // ✅ Get only ACTIVE + APPROVED doctors (for patients & receptionist)
    public List<Doctor> getActiveDoctors() {
        return doctorRepo.findAllActiveApproved();
    }

    // ✅ Search doctors (name / username / specialty)
    public List<Doctor> searchDoctors(String q) {
        if (q == null || q.trim().isEmpty()) {
            return getActiveDoctors();
        }
        return doctorRepo.searchActiveApproved(q);
    }

    // ✅ Admin: get ALL doctors
    public List<Doctor> getAllDoctors() {
        return doctorRepo.findAll();
    }

    // ✅ Get doctor by ID
    public Doctor getDoctorById(Long id) {
        return doctorRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Doctor not found with ID: " + id));
    }

    // ✅ Update availability text
    public Doctor updateAvailability(Long doctorId, String availability) {
        Doctor doctor = getDoctorById(doctorId);
        doctor.setAvailability(availability);
        return doctorRepo.save(doctor);
    }

    // ✅ Update availability slots
    @Transactional
    public List<DoctorAvailability> updateAvailabilitySlots(Long doctorId, List<AvailabilitySlotDto> slots) {
        Doctor doctor = getDoctorById(doctorId);

        // delete old slots
        availRepo.deleteByDoctorId(doctorId);

        // insert new slots
        for (AvailabilitySlotDto dto : slots) {
            DoctorAvailability slot = new DoctorAvailability();
            slot.setDoctor(doctor);
            slot.setDayOfWeek(dto.getDayOfWeek());
            slot.setStartTime(dto.getStartTime());
            slot.setEndTime(dto.getEndTime());
            availRepo.save(slot);
        }

        return availRepo.findByDoctorId(doctorId);
    }

    // ✅ Get availability slots
    public List<DoctorAvailability> getAvailabilitySlots(Long doctorId) {
        return availRepo.findByDoctorId(doctorId);
    }

    // ✅ Approve doctor (Admin)
    public Doctor approveDoctor(Long id) {
        Doctor doctor = getDoctorById(id);
        doctor.setApproved(true);
        return doctorRepo.save(doctor);
    }

    // ✅ Activate doctor (Admin FIX)
    public Doctor activateDoctor(Long id) {
        Doctor doctor = getDoctorById(id);
        doctor.setActive(true);
        return doctorRepo.save(doctor);
    }

    // ✅ Deactivate doctor (Admin FIX)
    public Doctor deactivateDoctor(Long id) {
        Doctor doctor = getDoctorById(id);
        doctor.setActive(false);
        return doctorRepo.save(doctor);
    }

    // ✅ Update doctor profile
    public Doctor updateProfile(Long doctorId, Doctor updated) {
        Doctor doctor = getDoctorById(doctorId);

        if (updated.getBio() != null) doctor.setBio(updated.getBio());
        if (updated.getSpecialty() != null) doctor.setSpecialty(updated.getSpecialty());
        if (updated.getExperience() != null) doctor.setExperience(updated.getExperience());
        if (updated.getPhotoUrl() != null) doctor.setPhotoUrl(updated.getPhotoUrl());
        if (updated.getName() != null) doctor.setName(updated.getName());

        return doctorRepo.save(doctor);
    }

    public Object searchActiveDoctors(String q) {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'searchActiveDoctors'");
    }
}