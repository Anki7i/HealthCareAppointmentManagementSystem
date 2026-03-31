import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { HttpService } from '../../services/http.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-receptionist-appointments',
  templateUrl: './receptionist-appointments.component.html',
  styleUrls: ['./receptionist-appointments.component.scss'],
  providers: [DatePipe]
})
export class ReceptionistAppointmentsComponent implements OnInit {

  appointmentList: any[] = [];
  isLoading = false;

  filter = 'ALL';
  searchTerm = '';

  showReschedule = false;
  selectedAppt: any = null;
  isRescheduling = false;

  itemForm: FormGroup;

  successMessage = '';
  errorMessage = '';

  // ✅ Medical records
  showRecordsModal = false;
  selectedApptRecords: any[] = [];
  isLoadingRecords = false;
  recordsAppt: any = null;

  constructor(
    private http: HttpService,
    private toast: ToastService,
    private fb: FormBuilder,
    private datePipe: DatePipe
  ) {
    this.itemForm = this.fb.group({
      id: ['', Validators.required],
      time: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.getAppointments();
  }

  // ─────────────────────────────────────────────
  // ✅ GET ALL APPOINTMENTS
  // ─────────────────────────────────────────────
  getAppointments() {
    this.isLoading = true;

    this.http.getAllAppointments().subscribe({
      next: (data: any) => {
        this.appointmentList = data || [];
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.toast.error('Failed to load appointments');
      }
    });
  }

  // ─────────────────────────────────────────────
  // ✅ COUNT BY STATUS
  // ─────────────────────────────────────────────
  getCount(status: string) {
    return this.appointmentList.filter(a => a.status === status).length;
  }

  // ─────────────────────────────────────────────
  // ✅ FILTER + SEARCH
  // ─────────────────────────────────────────────
  get filteredList() {
    const search = this.searchTerm.toLowerCase();

    return this.appointmentList.filter(a => {

      const matchFilter =
        this.filter === 'ALL' || a.status === this.filter;

      const matchSearch =
        !search ||
        a.patient?.username?.toLowerCase().includes(search) ||
        a.patient?.name?.toLowerCase().includes(search) ||
        a.doctor?.username?.toLowerCase().includes(search) ||
        a.doctor?.name?.toLowerCase().includes(search) ||
        a.doctor?.specialty?.toLowerCase().includes(search) ||
        (a.appointmentId || '').toLowerCase().includes(search);

      return matchFilter && matchSearch;
    });
  }

  // ─────────────────────────────────────────────
  // ✅ RESCHEDULE
  // ─────────────────────────────────────────────
  openReschedule(appt: any) {
    this.selectedAppt = appt;
    this.showReschedule = true;

    this.itemForm.patchValue({
      id: appt.id,
      time: ''
    });

    this.successMessage = '';
    this.errorMessage = '';
  }

  onSubmit() {
    if (this.itemForm.invalid) return;

    this.isRescheduling = true;

    const formattedTime = this.datePipe.transform(
      this.itemForm.value.time,
      'yyyy-MM-dd HH:mm:ss'
    );

    this.http.reScheduleAppointment(
      this.itemForm.value.id,
      { time: formattedTime }
    ).subscribe({
      next: () => {
        this.isRescheduling = false;
        this.showReschedule = false;

        this.toast.success('Appointment rescheduled successfully');

        this.itemForm.reset();
        this.getAppointments();
      },
      error: () => {
        this.isRescheduling = false;
        this.toast.error('Failed to reschedule appointment');
      }
    });
  }

  // ─────────────────────────────────────────────
  // ✅ MEDICAL RECORDS VIEW
  // ─────────────────────────────────────────────
  openRecords(appt: any) {
    this.recordsAppt = appt;
    this.showRecordsModal = true;
    this.isLoadingRecords = true;
    this.selectedApptRecords = [];

    this.http.getAppointmentRecords(appt.id).subscribe({
      next: (data: any) => {
        this.selectedApptRecords = data || [];
        this.isLoadingRecords = false;
      },
      error: (e: any) => {
        this.isLoadingRecords = false;
        this.toast.error(e?.error || 'Failed to load medical records');
      }
    });
  }

  // ─────────────────────────────────────────────
  // ✅ PRINT MEDICAL RECORD
  // ─────────────────────────────────────────────
  printRecord(record: any) {
    const win = window.open('', '_blank', 'width=800,height=600');
    if (!win) return;

    const appt = this.recordsAppt;

    win.document.write(`
      <html>
      <head>
        <title>Medical Record</title>
        <style>
          body { font-family: Arial; padding: 20px; }
          h2 { color: #1d4ed8; }
          .section { margin-bottom: 15px; }
        </style>
      </head>
      <body>
        <h2>HealthCare HMS - Medical Record</h2>

        <div class="section"><b>Patient:</b> ${appt?.patient?.name || ''}</div>
        <div class="section"><b>Doctor:</b> ${record?.doctor?.name || ''}</div>
        <div class="section"><b>Date:</b> ${new Date(record.recordDate).toLocaleDateString()}</div>

        <div class="section"><b>Diagnosis:</b> ${record.diagnosis || '-'}</div>
        <div class="section"><b>Medicines:</b> ${record.medicines || '-'}</div>
        <div class="section"><b>Notes:</b> ${record.notes || '-'}</div>

      </body>
      </html>
    `);

    win.document.close();
    win.print();
  }

  // ─────────────────────────────────────────────
  // ✅ STATUS STYLE
  // ─────────────────────────────────────────────
  statusClass(status: string) {
    const map: any = {
      SCHEDULED: 'badge-blue',
      RESCHEDULED: 'badge-yellow',
      COMPLETED: 'badge-green',
      CANCELLED: 'badge-red',
      MISSED: 'badge-purple'
    };
    return map[status] || 'badge-gray';
  }

  // ─────────────────────────────────────────────
  // ✅ STATUS ICON (FIXED ERROR)
  // ─────────────────────────────────────────────
  statusIcon(status: string): string {
    const icons: any = {
      SCHEDULED: '📅',
      RESCHEDULED: '🔄',
      COMPLETED: '✔️',
      CANCELLED: '❌',
      MISSED: '⚠️'
    };
    return icons[status] || '•';
  }
}