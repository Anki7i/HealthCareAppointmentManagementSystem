import { Component, OnInit } from '@angular/core';
import { HttpService } from '../../services/http.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-doctor-appointments',
  templateUrl: './doctor-appointments.component.html',
  styleUrls: ['./doctor-appointments.component.scss']
})
export class DoctorAppointmentsComponent implements OnInit {
  appointmentList: any[] = [];
  isLoading = false;
  activeTab = 'all';
  searchTerm = '';
  avatarColors = ['#1d4ed8','#15803d','#b45309','#6d28d9','#0369a1','#b91c1c'];

  // Status update modal
  showStatusModal = false;
  selectedAppt: any = null;
  newStatus = '';
  consultNotes = '';
  isUpdating = false;

  // Medical record modal
  showRecordModal = false;
  medForm = { diagnosis:'', description:'', medicines:'', precautions:'', prescription:'', notes:'' };
  isAddingRecord = false;
  existingRecord: any = null; // prevent duplicate records per appointment

  // Patient history modal
  showHistoryModal = false;
  historyPatient: any = null;
  patientHistory: any[] = [];
  isLoadingHistory = false;

  constructor(
    private http: HttpService,
    private auth: AuthService,
    private toast: ToastService
  ) {}

  ngOnInit() { this.getAppointments(); }

  getAppointments() {
    const id = this.auth.getUserId();
    if (!id) return;
    this.isLoading = true;
    this.http.getAppointmentByDoctor(id).subscribe({
      next: (d: any) => { this.appointmentList = d || []; this.isLoading = false; },
      error: () => { this.isLoading = false; }
    });
  }

  getCountByStatus(s: string) { return this.appointmentList.filter(a => a.status === s).length; }

  get filteredList() {
    const today = new Date(); today.setHours(0,0,0,0);
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate()+1);
    return this.appointmentList.filter(a => {
      const s = this.searchTerm.toLowerCase();
      const m = !s || a.patient?.username?.toLowerCase().includes(s) || a.patient?.name?.toLowerCase().includes(s);
      const d = new Date(a.appointmentTime);
      if (this.activeTab === 'today')     return m && d >= today && d < tomorrow;
      if (this.activeTab === 'upcoming')  return m && d >= tomorrow && ['SCHEDULED','RESCHEDULED'].includes(a.status);
      if (this.activeTab === 'completed') return m && ['COMPLETED','CANCELLED','MISSED'].includes(a.status);
      return m;
    });
  }

  openStatusModal(appt: any) {
    this.selectedAppt = appt;
    this.newStatus = appt.status;
    this.consultNotes = appt.consultationNotes || '';
    this.showStatusModal = true;
  }

  updateStatus() {
    if (!this.selectedAppt) return;
    this.isUpdating = true;
    this.http.updateAppointmentStatus(this.selectedAppt.id, this.newStatus, this.consultNotes).subscribe({
      next: () => {
        this.isUpdating = false;
        this.showStatusModal = false;
        this.toast.success('Appointment status updated');
        this.getAppointments();
      },
      error: () => { this.isUpdating = false; this.toast.error('Failed to update status'); }
    });
  }

  openRecordModal(appt: any) {
    this.selectedAppt = appt;
    this.existingRecord = null;
    this.medForm = { diagnosis:'', description:'', medicines:'', precautions:'', prescription:'', notes:'' };
    this.showRecordModal = true;
  }

  addRecord() {
    if (!this.selectedAppt || !this.medForm.diagnosis) {
      this.toast.error('Diagnosis is required'); return;
    }
    this.isAddingRecord = true;
    const payload = {
      ...this.medForm,
      patientId: this.selectedAppt.patient.id,
      appointmentId: this.selectedAppt.id
    };
    this.http.addMedicalRecord(this.auth.getUserId(), payload).subscribe({
      next: () => {
        this.isAddingRecord = false;
        this.showRecordModal = false;
        this.toast.success('Medical record added. Patient can now view it.');
      },
      error: (e: any) => {
        this.isAddingRecord = false;
        this.toast.error(e?.error || 'Failed to add record');
      }
    });
  }

  openPatientHistory(appt: any) {
    this.historyPatient = appt.patient;
    this.showHistoryModal = true;
    this.isLoadingHistory = true;
    this.patientHistory = [];
    this.http.getDoctorPatientHistory(appt.patient.id).subscribe({
      next: (d: any) => { this.patientHistory = d || []; this.isLoadingHistory = false; },
      error: () => { this.isLoadingHistory = false; this.toast.error('Could not load history'); }
    });
  }

  printRecord(record: any) {
    const win = window.open('', '_blank', 'width=800,height=600');
    if (!win) return;
    win.document.write(`<!DOCTYPE html><html><head><title>Medical Record</title>
    <style>body{font-family:Arial,sans-serif;margin:40px;color:#1e293b;}
    .header{border-bottom:2px solid #1d4ed8;padding-bottom:16px;margin-bottom:24px;}
    .clinic{font-size:22px;font-weight:700;color:#1d4ed8;}
    .section{margin-bottom:16px;}.section-label{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#64748b;margin-bottom:5px;}
    .section-value{font-size:13px;color:#1e293b;background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;padding:10px 12px;white-space:pre-wrap;}
    .grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;}
    .footer{margin-top:40px;border-top:1px solid #e2e8f0;padding-top:14px;font-size:11px;color:#94a3b8;}</style></head><body>
    <div class="header"><div class="clinic">HealthCare HMS</div><div style="font-size:13px;color:#64748b;margin-top:4px;">Medical Record &mdash; ${new Date(record.recordDate).toLocaleDateString()}</div></div>
    <div class="grid">
    <div class="section"><div class="section-label">Patient</div><div class="section-value">${this.historyPatient?.name || this.historyPatient?.username || '—'}<br>${this.historyPatient?.email || ''}</div></div>
    <div class="section"><div class="section-label">Physician</div><div class="section-value">Dr. ${record.doctor?.name || record.doctor?.username || '—'}<br>${record.doctor?.specialty || ''}</div></div>
    </div>
    <div class="section"><div class="section-label">Diagnosis</div><div class="section-value">${record.diagnosis || '—'}</div></div>
    ${record.description ? `<div class="section"><div class="section-label">Description</div><div class="section-value">${record.description}</div></div>` : ''}
    ${record.medicines ? `<div class="section"><div class="section-label">Medicines</div><div class="section-value">${record.medicines}</div></div>` : ''}
    ${record.precautions ? `<div class="section"><div class="section-label">Precautions</div><div class="section-value">${record.precautions}</div></div>` : ''}
    ${record.notes ? `<div class="section"><div class="section-label">Notes</div><div class="section-value">${record.notes}</div></div>` : ''}
    <div class="footer">HealthCare HMS &bull; Generated ${new Date().toLocaleString()}</div>
    </body></html>`);
    win.document.close(); win.focus(); setTimeout(() => win.print(), 400);
  }

  avatarColor(name: string): string {
    if (!name) return this.avatarColors[0];
    return this.avatarColors[name.charCodeAt(0) % this.avatarColors.length];
  }
  statusBadge(s: string) {
    const m: any = { SCHEDULED:'badge-blue', RESCHEDULED:'badge-yellow', COMPLETED:'badge-green', CANCELLED:'badge-red', MISSED:'badge-purple' };
    return m[s] || 'badge-gray';
  }
}