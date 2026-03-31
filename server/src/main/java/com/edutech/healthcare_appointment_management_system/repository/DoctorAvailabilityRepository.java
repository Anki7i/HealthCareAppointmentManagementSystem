package com.edutech.healthcare_appointment_management_system.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.edutech.healthcare_appointment_management_system.entity.DoctorAvailability;
import java.util.List;
@Repository
public interface DoctorAvailabilityRepository extends JpaRepository<DoctorAvailability,Long> {
    List<DoctorAvailability> findByDoctorId(Long doctorId);
    void deleteByDoctorId(Long doctorId);
}