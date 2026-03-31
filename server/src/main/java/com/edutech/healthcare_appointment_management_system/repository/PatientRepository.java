package com.edutech.healthcare_appointment_management_system.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.edutech.healthcare_appointment_management_system.entity.Patient;
import java.util.List;
import java.util.Optional;
@Repository
public interface PatientRepository extends JpaRepository<Patient, Long> {
    Optional<Patient> findByCustomId(String customId);
    Optional<Patient> findByUsername(String username);

    @Query("SELECT p FROM Patient p WHERE " +
           "LOWER(p.username) LIKE LOWER(CONCAT('%',:q,'%')) OR " +
           "LOWER(p.name) LIKE LOWER(CONCAT('%',:q,'%')) OR " +
           "LOWER(p.email) LIKE LOWER(CONCAT('%',:q,'%'))")
    List<Patient> searchPatients(@Param("q") String q);
}