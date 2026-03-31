package com.edutech.healthcare_appointment_management_system.dto;
import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.Date;
public class TimeDto {
    @JsonFormat(shape=JsonFormat.Shape.STRING,pattern="yyyy-MM-dd HH:mm:ss")
    private Date time;
    private String reason;
    @JsonCreator
    public TimeDto(@JsonProperty("time") Date time){this.time=time;}
    public TimeDto(){}
    public Date getTime(){return time;} public void setTime(Date v){this.time=v;}
    public String getReason(){return reason;} public void setReason(String v){this.reason=v;}
}

