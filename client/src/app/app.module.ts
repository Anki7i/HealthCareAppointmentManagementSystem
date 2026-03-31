import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { CommonModule } from '@angular/common';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

import { LoginComponent } from './login/login.component';
import { RegistrationComponent } from './registration/registration.component';
import { OtpVerifyComponent } from './otp-verify/otp-verify.component';
import { DashbaordComponent } from './dashbaord/dashbaord.component';

import { PatientRecordsComponent } from './patient-records/patient-records.component';
import { PatientProfileComponent } from './patient-profile/patient-profile.component';

import { DoctorAvailabilityComponent } from './doctor-availability/doctor-availability.component';

import { ReceptionistAppointmentsComponent } from './receptionist-appointments/receptionist-appointments.component';

import { ReceptionistMedicalRecordsComponent } from './receptionist-medical-records/receptionist-medical-records.component';

import { AdminDashboardComponent } from './admin-dashboard/admin-dashboard.component';
import { AiChatbotComponent } from './admin-users/ai-chatbot.component';

import { HttpService } from '../services/http.service';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';
import { DoctorAppointmentsComponent } from './doctor-appointment/doctor-appointments.component';
import { ReceptionistScheduleComponent } from './receptionist-schedule-appointments/receptionist-schedule-appointments.component';
import { PatientAppointmentsComponent } from './patient-appointment/patient-appointment.component';
import { PatientScheduleComponent } from './patient-schedule/patient-schedule.component';


@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    RegistrationComponent,
    OtpVerifyComponent,
    DashbaordComponent,
    PatientAppointmentsComponent,
    PatientScheduleComponent,
    PatientRecordsComponent,
    PatientProfileComponent,
    DoctorAppointmentsComponent,
    DoctorAvailabilityComponent,
    ReceptionistAppointmentsComponent,
    ReceptionistScheduleComponent,
    ReceptionistMedicalRecordsComponent,
    AdminDashboardComponent,
    AiChatbotComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    CommonModule,
  ],
  providers: [HttpService, HttpClientModule, AuthService, ToastService],
  bootstrap: [AppComponent],
})
export class AppModule {}