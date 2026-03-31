import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '../guards/auth.guard';

import { LoginComponent } from './login/login.component';
import { RegistrationComponent } from './registration/registration.component';
import { OtpVerifyComponent } from './otp-verify/otp-verify.component';
import { DashbaordComponent } from './dashbaord/dashbaord.component';

import { PatientScheduleComponent } from './patient-schedule/patient-schedule.component';
import { PatientRecordsComponent } from './patient-records/patient-records.component';
import { PatientProfileComponent } from './patient-profile/patient-profile.component';

import { DoctorAvailabilityComponent } from './doctor-availability/doctor-availability.component';
import { ReceptionistAppointmentsComponent } from './receptionist-appointments/receptionist-appointments.component';

import { ReceptionistMedicalRecordsComponent } from './receptionist-medical-records/receptionist-medical-records.component';
import { AdminDashboardComponent } from './admin-dashboard/admin-dashboard.component';
import { PatientAppointmentsComponent } from './patient-appointment/patient-appointment.component';
import { DoctorAppointmentsComponent } from './doctor-appointment/doctor-appointments.component';
import { ReceptionistScheduleComponent } from './receptionist-schedule-appointments/receptionist-schedule-appointments.component';

const routes: Routes = [
  // ── Auth (public) ─────────────────────────────────────────────────────
  { path: 'login',        component: LoginComponent },
  { path: 'registration', component: RegistrationComponent },
  { path: 'otp-verify',   component: OtpVerifyComponent },

  // ── Patient ───────────────────────────────────────────────────────────
  { path: 'patient-appointments', component: PatientAppointmentsComponent, canActivate: [AuthGuard], data: { roles: ['PATIENT'] } },
  { path: 'patient-schedule',     component: PatientScheduleComponent,     canActivate: [AuthGuard], data: { roles: ['PATIENT'] } },
  { path: 'patient-records',      component: PatientRecordsComponent,      canActivate: [AuthGuard], data: { roles: ['PATIENT'] } },

  // ── Doctor ────────────────────────────────────────────────────────────
  { path: 'doctor-appointments',  component: DoctorAppointmentsComponent,  canActivate: [AuthGuard], data: { roles: ['DOCTOR'] } },
  { path: 'doctor-availability',  component: DoctorAvailabilityComponent,  canActivate: [AuthGuard], data: { roles: ['DOCTOR'] } },

  // ── Receptionist ──────────────────────────────────────────────────────
  { path: 'receptionist-appointments',    component: ReceptionistAppointmentsComponent,   canActivate: [AuthGuard], data: { roles: ['RECEPTIONIST'] } },
  { path: 'receptionist-schedule',        component: ReceptionistScheduleComponent,        canActivate: [AuthGuard], data: { roles: ['RECEPTIONIST'] } },
  { path: 'receptionist-medical-records', component: ReceptionistMedicalRecordsComponent, canActivate: [AuthGuard], data: { roles: ['RECEPTIONIST'] } },

  // ── Admin ─────────────────────────────────────────────────────────────
  { path: 'admin-dashboard', component: AdminDashboardComponent, canActivate: [AuthGuard], data: { roles: ['ADMIN'] } },

  // ── Shared ────────────────────────────────────────────────────────────
  { path: 'patient-profile', component: PatientProfileComponent, canActivate: [AuthGuard] },
  { path: 'dashboard',       component: DashbaordComponent,      canActivate: [AuthGuard] },

  // ── Legacy test-compat aliases ────────────────────────────────────────
  { path: 'patient-appointment',                component: PatientAppointmentsComponent,      canActivate: [AuthGuard] },
  { path: 'schedule-appointment',               component: PatientScheduleComponent,           canActivate: [AuthGuard] },
  { path: 'doctor-appointment',                 component: DoctorAppointmentsComponent,        canActivate: [AuthGuard] },
  { path: 'receptionist-schedule-appointments', component: ReceptionistScheduleComponent,      canActivate: [AuthGuard] },

  // ── Fallback ──────────────────────────────────────────────────────────
  { path: '',   redirectTo: '/dashboard', pathMatch: 'full' },
  { path: '**', redirectTo: '/dashboard', pathMatch: 'full' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}