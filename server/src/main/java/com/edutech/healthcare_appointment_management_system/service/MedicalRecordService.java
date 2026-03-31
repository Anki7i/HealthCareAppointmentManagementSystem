package com.edutech.healthcare_appointment_management_system.service;

import com.edutech.healthcare_appointment_management_system.dto.MedicalRecordDto;
import com.edutech.healthcare_appointment_management_system.entity.*;
import com.edutech.healthcare_appointment_management_system.repository.*;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class MedicalRecordService {

    @Autowired
    private MedicalRecordRepository recordRepo;

    @Autowired
    private PatientRepository patientRepo;

    @Autowired
    private DoctorRepository doctorRepo;

    @Autowired
    private AppointmentRepository apptRepo;

    /**
     * Create a medical record.
     * One medical record per appointment is enforced.
     */
    @Transactional
    public MedicalRecord createRecord(Long doctorId, MedicalRecordDto dto) {

        Doctor doctor = doctorRepo.findById(doctorId)
                .orElseThrow(() -> new RuntimeException(
                        "Doctor not found with id: " + doctorId));

        Patient patient = patientRepo.findById(dto.getPatientId())
                .orElseThrow(() -> new RuntimeException(
                        "Patient not found with id: " + dto.getPatientId()));

        /**
         * Enforce ONE record per appointment
         */
        if (dto.getAppointmentId() != null &&
            recordRepo.existsByAppointmentId(dto.getAppointmentId())) {
            throw new RuntimeException(
                    "A medical record already exists for this appointment. Use update instead.");
        }

        MedicalRecord record = new MedicalRecord();
        record.setDoctor(doctor);
        record.setPatient(patient);

        /**
         * Link appointment if provided
         */
        if (dto.getAppointmentId() != null) {
            Appointment appointment = apptRepo.findById(dto.getAppointmentId())
                    .orElseThrow(() -> new RuntimeException(
                            "Appointment not found with id: " + dto.getAppointmentId()));
            record.setAppointment(appointment);
        }

        record.setDiagnosis(dto.getDiagnosis());
        record.setDescription(dto.getDescription());
        record.setMedicines(dto.getMedicines());
        record.setPrecautions(dto.getPrecautions());
        record.setPrescription(dto.getPrescription());
        record.setNotes(dto.getNotes());

        record.setRecordDate(LocalDateTime.now());
        record.setLocked(false);

        return recordRepo.save(record);
    }

    /**
     * Update medical record.
     * Locked records cannot be edited.
     */
    @Transactional
    public MedicalRecord updateRecord(Long id, MedicalRecordDto dto) {

        MedicalRecord record = recordRepo.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Medical record not found with id: " + id));

        if (record.isLocked()) {
            throw new RuntimeException(
                    "This medical record is locked and cannot be edited.");
        }

        if (dto.getDiagnosis() != null)
            record.setDiagnosis(dto.getDiagnosis());

        if (dto.getDescription() != null)
            record.setDescription(dto.getDescription());

        if (dto.getMedicines() != null)
            record.setMedicines(dto.getMedicines());

        if (dto.getPrecautions() != null)
            record.setPrecautions(dto.getPrecautions());

        if (dto.getPrescription() != null)
            record.setPrescription(dto.getPrescription());

        if (dto.getNotes() != null)
            record.setNotes(dto.getNotes());

        return recordRepo.save(record);
    }

    @Transactional
    public MedicalRecord lockRecord(Long id) {

        MedicalRecord record = recordRepo.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Medical record not found with id: " + id));

        record.setLocked(true);
        return recordRepo.save(record);
    }

    public List<MedicalRecord> getByDoctor(Long doctorId) {
        return recordRepo.findByDoctorIdOrderByRecordDateDesc(doctorId);
    }

    public List<MedicalRecord> getByPatient(Long patientId) {
        return recordRepo.findByPatientIdOrderByRecordDateDesc(patientId);
    }

    public List<MedicalRecord> getAll() {
        return recordRepo.findAll();
    }

    public List<MedicalRecord> getByPatientForReceptionist(Long patientId) {

        return recordRepo.findByPatientIdOrderByRecordDateDesc(patientId)
                .stream()
                .filter(record ->
                        record.getAppointment() != null &&
                        "COMPLETED".equalsIgnoreCase(
                                record.getAppointment().getStatus()))
                .collect(Collectors.toList());
    }

    public List<MedicalRecord> getByAppointment(Long appointmentId) {

        throw new UnsupportedOperationException("Unimplemented method 'getByAppointment'");
    }
}