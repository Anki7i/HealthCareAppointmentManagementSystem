package com.edutech.healthcare_appointment_management_system.dto;
public class AvailabilitySlotDto {
    private String dayOfWeek;
    private String startTime;
    private String endTime;
    public AvailabilitySlotDto(){}
    public String getDayOfWeek(){return dayOfWeek;} public void setDayOfWeek(String v){this.dayOfWeek=v;}
    public String getStartTime(){return startTime;} public void setStartTime(String v){this.startTime=v;}
    public String getEndTime(){return endTime;} public void setEndTime(String v){this.endTime=v;}
}

