package com.edutech.healthcare_appointment_management_system.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import com.edutech.healthcare_appointment_management_system.entity.Appointment;
import java.util.Date;
import java.util.List;
import java.util.Optional;
@Repository
public interface AppointmentRepository extends JpaRepository<Appointment,Long> {
    List<Appointment> findByPatientIdOrderByAppointmentTimeDesc(Long patientId);
    List<Appointment> findByDoctorIdOrderByAppointmentTimeDesc(Long doctorId);
    Optional<Appointment> findByAppointmentId(String id);
    @Query("SELECT a FROM Appointment a WHERE a.doctor.id=:doctorId AND a.appointmentTime=:time AND a.status!='CANCELLED'")
    List<Appointment> findOverlapping(Long doctorId, Date time);
    List<Appointment> findByDoctorIdAndStatus(Long doctorId, String status);
    List<Appointment> findByPatientIdAndStatus(Long patientId, String status);
}
