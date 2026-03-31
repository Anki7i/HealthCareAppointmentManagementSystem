package com.edutech.healthcare_appointment_management_system.dto;
public class ProfileUpdateDto {
    private String name;
    private String email;
    private String phone;
    private String address;
    private Integer age;
    private String gender;
    private String bloodGroup;
    private String emergencyContact;
    private String specialty;
    private String bio;
    private Integer experience;
    private String photoUrl;
    private String deskInfo;
    private String department;
    private String shift;
    public ProfileUpdateDto(){}
    public String getName(){return name;} public void setName(String v){this.name=v;}
    public String getEmail(){return email;} public void setEmail(String v){this.email=v;}
    public String getPhone(){return phone;} public void setPhone(String v){this.phone=v;}
    public String getAddress(){return address;} public void setAddress(String v){this.address=v;}
    public Integer getAge(){return age;} public void setAge(Integer v){this.age=v;}
    public String getGender(){return gender;} public void setGender(String v){this.gender=v;}
    public String getBloodGroup(){return bloodGroup;} public void setBloodGroup(String v){this.bloodGroup=v;}
    public String getEmergencyContact(){return emergencyContact;} public void setEmergencyContact(String v){this.emergencyContact=v;}
    public String getSpecialty(){return specialty;} public void setSpecialty(String v){this.specialty=v;}
    public String getBio(){return bio;} public void setBio(String v){this.bio=v;}
    public Integer getExperience(){return experience;} public void setExperience(Integer v){this.experience=v;}
    public String getPhotoUrl(){return photoUrl;} public void setPhotoUrl(String v){this.photoUrl=v;}
    public String getDeskInfo(){return deskInfo;} public void setDeskInfo(String v){this.deskInfo=v;}
    public String getDepartment(){return department;} public void setDepartment(String v){this.department=v;}
    public String getShift(){return shift;} public void setShift(String v){this.shift=v;}
}