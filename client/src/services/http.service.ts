import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment.development';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class HttpService {
  private serverName = environment.apiUrl;

  constructor(private http: HttpClient, private auth: AuthService) {}

  // ── Headers ────────────────────────────────────────────────────────────────
  private json(): HttpHeaders {
    return new HttpHeaders({ 'Content-Type': 'application/json' });
  }

  private authH(): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.auth.getToken()}`
    });
  }

  // ==========================================================================
  // AUTH + OTP
  // ==========================================================================
  registerPatient(data: any): Observable<any> {
    return this.http.post(`${this.serverName}/api/patient/register`, data, { headers: this.json() });
  }

  registerDoctors(data: any): Observable<any> {
    return this.http.post(`${this.serverName}/api/doctors/register`, data, { headers: this.json() });
  }

  registerReceptionist(data: any): Observable<any> {
    return this.http.post(`${this.serverName}/api/receptionist/register`, data, { headers: this.json() });
  }

  bootstrapAdmin(data: any, setupKey: string): Observable<any> {
    return this.http.post(`${this.serverName}/api/admin/bootstrap`, data, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'X-Setup-Key': setupKey
      })
    });
  }

  login(data: any): Observable<any> {
    return this.http.post(`${this.serverName}/api/user/login`, data, { headers: this.json() });
  }

  // ── OTP
  sendOtp(email: string, purpose: 'LOGIN' | 'REGISTRATION'): Observable<any> {
    return this.http.post(
      `${this.serverName}/api/auth/send-otp`,
      { email, purpose },
      { headers: this.json() }
    );
  }

  verifyOtp(email: string, otp: string, purpose: 'LOGIN' | 'REGISTRATION'): Observable<any> {
    return this.http.post(
      `${this.serverName}/api/auth/verify-otp`,
      { email, otp, purpose },
      { headers: this.json() }
    );
  }

  resendOtp(email: string, purpose: 'LOGIN' | 'REGISTRATION'): Observable<any> {
    return this.http.post(
      `${this.serverName}/api/auth/resend-otp`,
      { email, purpose },
      { headers: this.json() }
    );
  }

  // ==========================================================================
  // PROFILE
  // ==========================================================================
  getProfile(userId: number): Observable<any> {
    return this.http.get(`${this.serverName}/api/profile/${userId}`, { headers: this.authH() });
  }

  updateProfile(userId: number, data: any): Observable<any> {
    return this.http.put(`${this.serverName}/api/profile/${userId}`, data, { headers: this.authH() });
  }

  // ==========================================================================
  // PATIENT
  // ==========================================================================
  getDoctors(search?: string): Observable<any> {
    const q = search ? `?search=${encodeURIComponent(search)}` : '';
    return this.http.get(`${this.serverName}/api/patient/doctors${q}`, { headers: this.authH() });
  }

  getDoctorAvailabilityForBooking(doctorId: number): Observable<any> {
    return this.http.get(
      `${this.serverName}/api/patient/doctors/${doctorId}/availability`,
      { headers: this.authH() }
    );
  }

  scheduleAppointment(data: any): Observable<any> {
    const { patientId, doctorId, time } = data;
    return this.http.post(
      `${this.serverName}/api/patient/appointment?patientId=${patientId}&doctorId=${doctorId}`,
      { time },
      { headers: this.authH() }
    );
  }

  getAppointmentByPatient(patientId: number): Observable<any> {
    return this.http.get(
      `${this.serverName}/api/patient/appointments?patientId=${patientId}`,
      { headers: this.authH() }
    );
  }

  cancelAppointment(appointmentId: number): Observable<any> {
    return this.http.put(
      `${this.serverName}/api/patient/appointments/${appointmentId}/cancel`,
      {},
      { headers: this.authH() }
    );
  }

  getMedicalRecords(patientId: number): Observable<any> {
    return this.http.get(
      `${this.serverName}/api/patient/medicalrecords?patientId=${patientId}`,
      { headers: this.authH() }
    );
  }

  // ==========================================================================
  // DOCTOR
  // ==========================================================================
  getAppointmentByDoctor(doctorId: number): Observable<any> {
    return this.http.get(
      `${this.serverName}/api/doctor/appointments?doctorId=${doctorId}`,
      { headers: this.authH() }
    );
  }

  updateAppointmentStatus(
    appointmentId: number,
    status: string,
    notes?: string
  ): Observable<any> {
    let url = `${this.serverName}/api/doctor/appointments/${appointmentId}/status?status=${status}`;
    if (notes) {
      url += `&consultationNotes=${encodeURIComponent(notes)}`;
    }
    return this.http.put(url, {}, { headers: this.authH() });
  }

  addMedicalRecord(doctorId: number, data: any): Observable<any> {
    return this.http.post(
      `${this.serverName}/api/doctor/medical-records?doctorId=${doctorId}`,
      data,
      { headers: this.authH() }
    );
  }

  updateMedicalRecord(recordId: number, data: any): Observable<any> {
    return this.http.put(
      `${this.serverName}/api/doctor/medical-records/${recordId}`,
      data,
      { headers: this.authH() }
    );
  }

  getDoctorMedicalRecords(doctorId: number): Observable<any> {
    return this.http.get(
      `${this.serverName}/api/doctor/medical-records?doctorId=${doctorId}`,
      { headers: this.authH() }
    );
  }

  getDoctorPatientHistory(patientId: number): Observable<any> {
    return this.http.get(
      `${this.serverName}/api/doctor/patient-records/${patientId}`,
      { headers: this.authH() }
    );
  }

  updateAvailabilitySlots(doctorId: number, slots: any[]): Observable<any> {
    return this.http.post(
      `${this.serverName}/api/doctor/availability-slots?doctorId=${doctorId}`,
      slots,
      { headers: this.authH() }
    );
  }

  getAvailabilitySlots(doctorId: number): Observable<any> {
    return this.http.get(
      `${this.serverName}/api/doctor/availability-slots?doctorId=${doctorId}`,
      { headers: this.authH() }
    );
  }

  getDoctorProfile(doctorId: number): Observable<any> {
    return this.http.get(
      `${this.serverName}/api/doctor/profile?doctorId=${doctorId}`,
      { headers: this.authH() }
    );
  }

  // ==========================================================================
  // RECEPTIONIST
  // ==========================================================================
  getAllAppointments(): Observable<any> {
    return this.http.get(`${this.serverName}/api/receptionist/appointments`, { headers: this.authH() });
  }

  scheduleAppointmentByReceptionist(data: any): Observable<any> {
    const { patientId, doctorId, time } = data;
    return this.http.post(
      `${this.serverName}/api/receptionist/appointment?patientId=${patientId}&doctorId=${doctorId}`,
      { time },
      { headers: this.authH() }
    );
  }

  scheduleAppointmentByName(data: {
    patientUsername: string;
    doctorUsername: string;
    time: string;
  }): Observable<any> {
    return this.http.post(
      `${this.serverName}/api/receptionist/appointment-by-name`,
      data,
      { headers: this.authH() }
    );
  }

  rescheduleAppointment(appointmentId: number, data: any): Observable<any> {
    return this.http.put(
      `${this.serverName}/api/receptionist/appointment-reschedule/${appointmentId}`,
      data,
      { headers: this.authH() }
    );
  }

  registerPatientByReceptionist(data: any): Observable<any> {
    return this.http.post(
      `${this.serverName}/api/receptionist/register-patient`,
      data,
      { headers: this.authH() }
    );
  }

  searchPatients(query: string): Observable<any> {
    return this.http.get(
      `${this.serverName}/api/receptionist/search/patients?q=${encodeURIComponent(query)}`,
      { headers: this.authH() }
    );
  }

  searchDoctorsForReceptionist(query: string): Observable<any> {
    return this.http.get(
      `${this.serverName}/api/receptionist/search/doctors?q=${encodeURIComponent(query)}`,
      { headers: this.authH() }
    );
  }

  getPatientMedicalRecordsForReceptionist(patientId: number): Observable<any> {
    return this.http.get(
      `${this.serverName}/api/receptionist/patients/${patientId}/medical-records`,
      { headers: this.authH() }
    );
  }

  getAppointmentRecords(appointmentId: number): Observable<any> {
    return this.http.get(
      `${this.serverName}/api/receptionist/appointments/${appointmentId}/records`,
      { headers: this.authH() }
    );
  }

  // ==========================================================================
  // ADMIN
  // ==========================================================================
  getAllUsers(): Observable<any> {
    return this.http.get(`${this.serverName}/api/admin/users`, { headers: this.authH() });
  }

  getAllPatients(): Observable<any> {
    return this.http.get(`${this.serverName}/api/admin/patients`, { headers: this.authH() });
  }

  getAllDoctors(): Observable<any> {
    return this.http.get(`${this.serverName}/api/admin/doctors`, { headers: this.authH() });
  }

  getAdminAppointments(): Observable<any> {
    return this.http.get(`${this.serverName}/api/admin/appointments`, { headers: this.authH() });
  }

  getAdminStats(): Observable<any> {
    return this.http.get(`${this.serverName}/api/admin/stats`, { headers: this.authH() });
  }

  approveDoctor(id: number): Observable<any> {
    return this.http.put(`${this.serverName}/api/admin/doctors/${id}/approve`, {}, { headers: this.authH() });
  }

  rejectDoctor(id: number): Observable<any> {
    return this.http.put(`${this.serverName}/api/admin/doctors/${id}/reject`, {}, { headers: this.authH() });
  }

  deactivateUser(id: number): Observable<any> {
    return this.http.put(`${this.serverName}/api/admin/users/${id}/deactivate`, {}, { headers: this.authH() });
  }

  activateUser(id: number): Observable<any> {
    return this.http.put(`${this.serverName}/api/admin/users/${id}/activate`, {}, { headers: this.authH() });
  }

  registerAdminUser(data: any): Observable<any> {
    return this.http.post(`${this.serverName}/api/admin/register-admin`, data, { headers: this.authH() });
  }
}