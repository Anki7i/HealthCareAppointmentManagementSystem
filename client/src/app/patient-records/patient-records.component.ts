import { Component, OnInit } from '@angular/core';
import { HttpService } from '../../services/http.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-patient-records',
  templateUrl: './patient-records.component.html',
  styleUrls: ['./patient-records.component.scss']
})
export class PatientRecordsComponent implements OnInit {
  records: any[] = [];
  isLoading = false;
  selected: any = null;

  constructor(private http: HttpService, private auth: AuthService) {}

  ngOnInit() { this.load(); }

  load() {
    this.isLoading = true;
    this.http.getMedicalRecords(this.auth.getUserId()).subscribe({
      next: (d: any) => { this.records = d || []; this.isLoading = false; },
      error: () => { this.isLoading = false; }
    });
  }

  printRecord(record: any) {
    const win = window.open('', '_blank', 'width=800,height=600');
    if (!win) return;
    win.document.write(`<!DOCTYPE html><html><head><title>Prescription</title>
    <style>body{font-family:Arial,sans-serif;margin:40px;color:#1e293b;}
    .header{border-bottom:2px solid #1d4ed8;padding-bottom:16px;margin-bottom:24px;display:flex;justify-content:space-between;}
    .clinic{font-size:22px;font-weight:700;color:#1d4ed8;}
    .section{margin-bottom:16px;}.section-label{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#64748b;margin-bottom:5px;}
    .section-value{font-size:13px;color:#1e293b;background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;padding:10px 12px;white-space:pre-wrap;}
    .grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;}
    .footer{margin-top:40px;border-top:1px solid #e2e8f0;padding-top:14px;font-size:11px;color:#94a3b8;}
    @media print{body{margin:20px;}}</style></head><body>
    <div class="header">
      <div><div class="clinic">HealthCare HMS</div><div style="font-size:13px;color:#64748b;">Prescription / Medical Record</div></div>
      <div style="text-align:right;font-size:12px;color:#64748b;">Date: ${new Date(record.recordDate).toLocaleDateString()}<br>Record: #${record.id}</div>
    </div>
    <div class="grid">
      <div class="section"><div class="section-label">Patient Details</div>
        <div class="section-value">${this.auth.getUserName() || 'Patient'}<br>${this.auth.getUserEmail() || ''}</div>
      </div>
      <div class="section"><div class="section-label">Physician</div>
        <div class="section-value">Dr. ${record.doctor?.name || record.doctor?.username || '—'}<br>${record.doctor?.specialty || ''}</div>
      </div>
    </div>
    <div class="section"><div class="section-label">Diagnosis</div><div class="section-value">${record.diagnosis || '—'}</div></div>
    ${record.description ? `<div class="section"><div class="section-label">Description</div><div class="section-value">${record.description}</div></div>` : ''}
    ${record.medicines ? `<div class="section"><div class="section-label">Prescribed Medicines</div><div class="section-value">${record.medicines}</div></div>` : ''}
    ${record.precautions ? `<div class="section"><div class="section-label">Precautions &amp; Instructions</div><div class="section-value">${record.precautions}</div></div>` : ''}
    ${record.notes ? `<div class="section"><div class="section-label">Doctor Notes</div><div class="section-value">${record.notes}</div></div>` : ''}
    <div class="footer">HealthCare HMS &bull; Generated ${new Date().toLocaleString()} &bull; Keep this for your records</div>
    </body></html>`);
    win.document.close(); win.focus(); setTimeout(() => win.print(), 400);
  }
}