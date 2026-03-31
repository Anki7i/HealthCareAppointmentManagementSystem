package com.edutech.healthcare_appointment_management_system.service;
import com.edutech.healthcare_appointment_management_system.dto.ProfileUpdateDto;
import com.edutech.healthcare_appointment_management_system.entity.*;
import com.edutech.healthcare_appointment_management_system.entity.User;
import com.edutech.healthcare_appointment_management_system.repository.*;
import com.edutech.healthcare_appointment_management_system.util.IdGeneratorUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.Collections;
import java.util.List;
@Service
public class UserService implements UserDetailsService {
    @Autowired private UserRepository userRepo;
    @Autowired private PatientRepository patientRepo;
    @Autowired private DoctorRepository doctorRepo;
    @Autowired private ReceptionistRepository recepRepo;
    @Autowired private AdminRepository adminRepo;
    @Autowired private PasswordEncoder encoder;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User u=userRepo.findByUsername(username)
            .orElseThrow(()->new UsernameNotFoundException("User not found: "+username));
        return new org.springframework.security.core.userdetails.User(
            u.getUsername(),u.getPassword(),
            Collections.singletonList(new SimpleGrantedAuthority(u.getRole())));
    }

    public Patient registerPatient(Patient p){
        validate(p.getUsername(),p.getEmail(),p.getPhone());
        p.setPassword(encoder.encode(p.getPassword())); p.setRole("PATIENT");
        Patient saved=patientRepo.save(p);
        saved.setCustomId(IdGeneratorUtil.generatePatientId(saved.getId()));
        return patientRepo.save(saved);
    }

    public Doctor registerDoctor(Doctor d){
        validate(d.getUsername(),d.getEmail(),d.getPhone());
        d.setPassword(encoder.encode(d.getPassword())); d.setRole("DOCTOR");
        d.setApproved(false); // requires admin approval
        Doctor saved=doctorRepo.save(d);
        saved.setCustomId(IdGeneratorUtil.generateDoctorId(saved.getId()));
        return doctorRepo.save(saved);
    }

    public Receptionist registerReceptionist(Receptionist r){
        validate(r.getUsername(),r.getEmail(),r.getPhone());
        r.setPassword(encoder.encode(r.getPassword())); r.setRole("RECEPTIONIST");
        Receptionist saved=recepRepo.save(r);
        saved.setCustomId(IdGeneratorUtil.generateReceptionistId(saved.getId()));
        return recepRepo.save(saved);
    }

    // SECTION 1: Admin registration - requires adminSecret header checked in controller
    public Admin registerAdmin(Admin a){
        validate(a.getUsername(),a.getEmail(),a.getPhone());
        a.setPassword(encoder.encode(a.getPassword())); a.setRole("ADMIN");
        Admin saved=adminRepo.save(a);
        saved.setCustomId(IdGeneratorUtil.generateAdminId(saved.getId()));
        return adminRepo.save(saved);
    }

    public User findByUsername(String u){return userRepo.findByUsername(u).orElse(null);}
    public User findById(Long id){return userRepo.findById(id).orElse(null);}
    public List<Patient> searchPatientsByName(String name){
        return patientRepo.findAll().stream()
            .filter(p->p.getName()!=null&&p.getName().toLowerCase().contains(name.toLowerCase()) ||
                       p.getUsername().toLowerCase().contains(name.toLowerCase()))
            .collect(java.util.stream.Collectors.toList());
    }

    public User updateProfile(Long userId, ProfileUpdateDto dto){
        User u=userRepo.findById(userId).orElseThrow(()->new RuntimeException("User not found"));
        if(dto.getName()!=null) u.setName(dto.getName());
        if(dto.getEmail()!=null&&!dto.getEmail().equals(u.getEmail())){
            if(userRepo.existsByEmail(dto.getEmail())) throw new RuntimeException("Email already in use");
            u.setEmail(dto.getEmail());
        }
        if(dto.getPhone()!=null) u.setPhone(dto.getPhone());
        if(u instanceof Patient){
            Patient p=(Patient)u;
            if(dto.getAge()!=null) p.setAge(dto.getAge());
            if(dto.getGender()!=null) p.setGender(dto.getGender());
            if(dto.getAddress()!=null) p.setAddress(dto.getAddress());
            if(dto.getBloodGroup()!=null) p.setBloodGroup(dto.getBloodGroup());
            if(dto.getEmergencyContact()!=null) p.setEmergencyContact(dto.getEmergencyContact());
            return patientRepo.save(p);
        } else if(u instanceof Doctor){
            Doctor d=(Doctor)u;
            if(dto.getSpecialty()!=null) d.setSpecialty(dto.getSpecialty());
            if(dto.getBio()!=null) d.setBio(dto.getBio());
            if(dto.getExperience()!=null) d.setExperience(dto.getExperience());
            if(dto.getPhotoUrl()!=null) d.setPhotoUrl(dto.getPhotoUrl());
            return doctorRepo.save(d);
        } else if(u instanceof Receptionist){
            Receptionist r=(Receptionist)u;
            if(dto.getDeskInfo()!=null) r.setDeskInfo(dto.getDeskInfo());
            if(dto.getDepartment()!=null) r.setDepartment(dto.getDepartment());
            if(dto.getShift()!=null) r.setShift(dto.getShift());
            return recepRepo.save(r);
        }
        return userRepo.save(u);
    }

    public void deactivateUser(Long id){userRepo.findById(id).ifPresent(u->{u.setActive(false);userRepo.save(u);});}
    public void activateUser(Long id){userRepo.findById(id).ifPresent(u->{u.setActive(true);userRepo.save(u);});}

    private void validate(String username,String email,String phone){
        if(username!=null&&userRepo.existsByUsername(username)) throw new RuntimeException("Username already exists: "+username);
        if(email!=null&&userRepo.existsByEmail(email)) throw new RuntimeException("Email already registered: "+email);
        if(phone!=null&&!phone.isBlank()&&userRepo.existsByPhone(phone)) throw new RuntimeException("Phone already registered: "+phone);
    }
}