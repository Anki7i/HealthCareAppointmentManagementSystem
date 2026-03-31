package com.edutech.healthcare_appointment_management_system.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.edutech.healthcare_appointment_management_system.entity.Doctor;

import java.util.List;
import java.util.Optional;

@Repository
public interface DoctorRepository extends JpaRepository<Doctor, Long> {

    Optional<Doctor> findByCustomId(String customId);
    Optional<Doctor> findByUsername(String username);

    // ✅ Get all active + approved doctors
    @Query("SELECT d FROM Doctor d WHERE d.active = true AND d.approved = true ORDER BY d.username")
    List<Doctor> findAllActiveApproved();

    // ✅ Search active + approved doctors (BEST for patient & receptionist)
    @Query("SELECT d FROM Doctor d WHERE d.active = true AND d.approved = true AND " +
           "(LOWER(d.username) LIKE LOWER(CONCAT('%',:q,'%')) OR " +
           " LOWER(d.specialty) LIKE LOWER(CONCAT('%',:q,'%')) OR " +
           " LOWER(d.name) LIKE LOWER(CONCAT('%',:q,'%')))")
    List<Doctor> searchActiveApproved(@Param("q") String q);

    // ✅ Search all doctors (admin use)
    @Query("SELECT d FROM Doctor d WHERE " +
           "LOWER(d.username) LIKE LOWER(CONCAT('%',:q,'%')) OR " +
           "LOWER(d.specialty) LIKE LOWER(CONCAT('%',:q,'%')) OR " +
           "LOWER(d.name) LIKE LOWER(CONCAT('%',:q,'%'))")
    List<Doctor> searchDoctors(@Param("q") String q);

    // ✅ Stats
    @Query("SELECT COUNT(d) FROM Doctor d WHERE d.approved = true AND d.active = true")
    long countApprovedActive();

    @Query("SELECT COUNT(d) FROM Doctor d WHERE d.approved = false")
    long countPendingApproval();

    // ✅ Optional (if you want simple active doctors)
    List<Doctor> findByActiveTrue();
}