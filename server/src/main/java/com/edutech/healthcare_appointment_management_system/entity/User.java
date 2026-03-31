package com.edutech.healthcare_appointment_management_system.entity;
import javax.persistence.*;

@Entity
@Table(name = "users")
@Inheritance(strategy = InheritanceType.SINGLE_TABLE)
@DiscriminatorColumn(name = "dtype", discriminatorType = DiscriminatorType.STRING)
public class User {

    public enum VerificationStatus { ACTIVE, VERIFICATION_PENDING, INACTIVE }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String customId;

    @Column(unique = true, nullable = false)
    private String username;

    @Column(nullable = false)
    private String password;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(unique = true)
    private String phone;

    @Column(nullable = false, columnDefinition = "varchar(50) default 'PATIENT'")
    private String role = "PATIENT";

    private String name;

    // active is the canonical "can login" flag
    private boolean active = true;

    // Email verification status — new users start as VERIFICATION_PENDING
    @Enumerated(EnumType.STRING)
    @Column(name = "verification_status", nullable = false, columnDefinition = "varchar(30) default 'ACTIVE'")
    private VerificationStatus verificationStatus = VerificationStatus.ACTIVE;

    public User() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getCustomId() { return customId; }
    public void setCustomId(String c) { this.customId = c; }
    public String getUsername() { return username; }
    public void setUsername(String u) { this.username = u; }
    public String getPassword() { return password; }
    public void setPassword(String p) { this.password = p; }
    public String getEmail() { return email; }
    public void setEmail(String e) { this.email = e; }
    public String getPhone() { return phone; }
    public void setPhone(String p) { this.phone = p; }
    public String getRole() { return role; }
    public void setRole(String r) { this.role = r; }
    public String getName() { return name; }
    public void setName(String n) { this.name = n; }
    public boolean isActive() { return active; }
    public void setActive(boolean a) { this.active = a; }
    public VerificationStatus getVerificationStatus() { return verificationStatus; }
    public void setVerificationStatus(VerificationStatus v) { this.verificationStatus = v; }

    /** Convenience: user can log in only when active AND email verified */
    public boolean isLoginAllowed() {
        return active && verificationStatus == VerificationStatus.ACTIVE;
    }
}
