package com.edutech.healthcare_appointment_management_system.dto;
import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonProperty;
public class LoginResponse {
    private String token;
    private String role;
    private Long userId;
    private String customId;
    private String username;
    private String name;
    private String email;
    private String phone;
    @JsonCreator
    public LoginResponse(@JsonProperty("token") String token, @JsonProperty("role") String role,
                         @JsonProperty("userId") Long userId, @JsonProperty("username") String username) {
        this.token=token; this.role=role; this.userId=userId; this.username=username;
    }
    public LoginResponse(){}
    public String getToken(){return token;} public void setToken(String v){this.token=v;}
    public String getRole(){return role;} public void setRole(String v){this.role=v;}
    public Long getUserId(){return userId;} public void setUserId(Long v){this.userId=v;}
    public String getCustomId(){return customId;} public void setCustomId(String v){this.customId=v;}
    public String getUsername(){return username;} public void setUsername(String v){this.username=v;}
    public String getName(){return name;} public void setName(String v){this.name=v;}
    public String getEmail(){return email;} public void setEmail(String v){this.email=v;}
    public String getPhone(){return phone;} public void setPhone(String v){this.phone=v;}
}

