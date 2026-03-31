import { Component, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { HttpService } from '../../services/http.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-receptionist-medical-records',
  templateUrl: './receptionist-medical-records.component.html',
  styleUrls: ['./receptionist-medical-records.component.scss']
})
export class ReceptionistMedicalRecordsComponent implements OnInit {

  // Patient search autocomplete
  patientSearch = '';
  patientResults: any[] = [];
  selectedPatient: any = null;
  showPatientDropdown = false;
  isSearchingPatients = false;
  private search$ = new Subject<string>();

  // Records for selected patient
  records: any[] = [];
  isLoadingRecords = false;

  // Selected record for detail modal
  viewRecord: any = null;

  constructor(private http: HttpService, private toast: ToastService) {}

  ngOnInit() {
    // Debounced patient search
    this.search$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(q => {
        if (q.length < 2) { this.patientResults = []; this.isSearchingPatients = false; return []; }
        this.isSearchingPatients = true;
        return this.http.searchPatients(q);
      })
    ).subscribe({
      next: (res: any) => {
        this.patientResults = res || [];
        this.isSearchingPatients = false;
        this.showPatientDropdown = this.patientResults.length > 0;
      },
      error: () => { this.isSearchingPatients = false; }
    });
  }

  onSearchInput() {
    this.selectedPatient = null;
    this.records = [];
    this.showPatientDropdown = false;
    this.search$.next(this.patientSearch);
  }

  selectPatient(p: any) {
    this.selectedPatient = p;
    this.patientSearch = p.name || p.username;
    this.showPatientDropdown = false;
    this.patientResults = [];
    this.loadRecords(p.id);
  }

  closeDropdown() {
    setTimeout(() => { this.showPatientDropdown = false; }, 200);
  }

  loadRecords(patientId: number) {
    this.isLoadingRecords = true;
    this.records = [];
    // Uses the dedicated endpoint that filters only COMPLETED appointment records
    this.http.getPatientMedicalRecordsForReceptionist(patientId).subscribe({
      next: (d: any) => { this.records = d || []; this.isLoadingRecords = false; },
      error: (e: any) => {
        this.isLoadingRecords = false;
        this.toast.error(e?.error || 'Failed to load medical records');
      }
    });
  }

  clearPatient() {
    this.selectedPatient = null;
    this.patientSearch = '';
    this.records = [];
    this.viewRecord = null;
  }

  openRecord(record: any) {
    this.viewRecord = record;
  }

  printRecord(record: any) {
    const patient = this.selectedPatient;
    const win = window.open('', '_blank', 'width=860,height=680');
    if (!win) return;
    win.document.write(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Medical Record — ${patient?.name || patient?.username}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', Arial, sans-serif; background: #fff; color: #1e293b; padding: 40px; font-size: 13px; }

  .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #1d4ed8; padding-bottom: 18px; margin-bottom: 28px; }
  .brand { display: flex; align-items: center; gap: 12px; }
  .brand-icon { width: 44px; height: 44px; background: linear-gradient(135deg, #1d4ed8, #1e3a8a); border-radius: 10px; display: flex; align-items: center; justify-content: center; color: #fff; font-size: 20px; }
  .brand-name { font-size: 20px; font-weight: 800; color: #1d4ed8; letter-spacing: -0.3px; }
  .brand-sub  { font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: 0.08em; }
  .record-meta { text-align: right; font-size: 12px; color: #64748b; line-height: 1.7; }
  .record-meta strong { color: #1e293b; }

  .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; }
  .info-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px 16px; }
  .info-card-title { font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.1em; color: #94a3b8; margin-bottom: 8px; }
  .info-name  { font-size: 15px; font-weight: 700; color: #1e293b; margin-bottom: 3px; }
  .info-line  { font-size: 12.5px; color: #475569; line-height: 1.6; }

  .section { margin-bottom: 18px; }
  .section-label { font-size: 10.5px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: #6366f1; margin-bottom: 7px; display: flex; align-items: center; gap: 6px; }
  .section-label::after { content: ''; flex: 1; border-top: 1px solid #e0e7ff; }
  .section-value { font-size: 13.5px; color: #1e293b; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 12px 14px; white-space: pre-wrap; line-height: 1.7; }
  .diagnosis-value { background: #eff6ff; border-color: #bfdbfe; color: #1e3a8a; font-weight: 600; font-size: 15px; }
  .medicine-value { background: #f0fdf4; border-color: #bbf7d0; }

  .footer { margin-top: 36px; padding-top: 14px; border-top: 1px solid #e5e7eb; display: flex; justify-content: space-between; align-items: center; font-size: 11px; color: #94a3b8; }
  .footer-note { font-style: italic; }

  @media print {
    body { padding: 20px; }
    .no-print { display: none; }
  }
</style>
</head>
<body>
<div class="header">
  <div class="brand">
    <div class="brand-icon">&#x2665;</div>
    <div>
      <div class="brand-name">HealthCare HMS</div>
      <div class="brand-sub">Healthcare Management System</div>
    </div>
  </div>
  <div class="record-meta">
    <div>Record Date: <strong>${new Date(record.recordDate).toLocaleDateString('en-IN', {year:'numeric',month:'long',day:'numeric'})}</strong></div>
    <div>Record ID: <strong>#${record.id}</strong></div>
    <div>Printed: <strong>${new Date().toLocaleString()}</strong></div>
  </div>
</div>

<div class="info-grid">
  <div class="info-card">
    <div class="info-card-title">&#x1F9D1; Patient Information</div>
    <div class="info-name">${patient?.name || patient?.username || '—'}</div>
    <div class="info-line">Username: @${patient?.username}</div>
    ${patient?.email ? `<div class="info-line">Email: ${patient.email}</div>` : ''}
    ${patient?.age ? `<div class="info-line">Age: ${patient.age} yrs ${patient.gender ? '| ' + patient.gender : ''}</div>` : ''}
    ${patient?.phone ? `<div class="info-line">Phone: ${patient.phone}</div>` : ''}
  </div>
  <div class="info-card">
    <div class="info-card-title">&#x1F3E5; Physician Information</div>
    <div class="info-name">Dr. ${record.doctor?.name || record.doctor?.username || '—'}</div>
    ${record.doctor?.specialty ? `<div class="info-line">Specialty: ${record.doctor.specialty}</div>` : ''}
    ${record.doctor?.email ? `<div class="info-line">Email: ${record.doctor.email}</div>` : ''}
  </div>
</div>

<div class="section">
  <div class="section-label">Diagnosis</div>
  <div class="section-value diagnosis-value">${record.diagnosis || '—'}</div>
</div>

${record.description ? `<div class="section"><div class="section-label">Description / Findings</div><div class="section-value">${record.description}</div></div>` : ''}

${record.medicines ? `<div class="section"><div class="section-label">&#x1F48A; Prescribed Medicines</div><div class="section-value medicine-value">${record.medicines}</div></div>` : ''}

${record.precautions ? `<div class="section"><div class="section-label">&#x26A0; Precautions &amp; Instructions</div><div class="section-value">${record.precautions}</div></div>` : ''}

${record.prescription ? `<div class="section"><div class="section-label">Prescription Details</div><div class="section-value">${record.prescription}</div></div>` : ''}

${record.notes ? `<div class="section"><div class="section-label">Additional Notes</div><div class="section-value">${record.notes}</div></div>` : ''}

<div class="footer">
  <div class="footer-note">This record is generated for administrative reference only.</div>
  <div>HealthCare HMS &copy; ${new Date().getFullYear()}</div>
</div>
</body></html>`);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 600);
  }
}