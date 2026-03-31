import { Component, OnInit } from '@angular/core';
import { HttpService } from '../../services/http.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { Appointment } from '../../models/appointment.model';


@Component({
  selector: 'app-patient-appointments',
  templateUrl: './patient-appointments.component.html',
  styleUrls: ['./patient-appointments.component.scss']
})
export class PatientAppointmentsComponent implements OnInit {

  appointmentList: Appointment[] = [];
  isLoading = false;

  activeTab: 'all' | 'upcoming' | 'completed' | 'cancelled' = 'all';
  searchTerm = '';

  /* Pagination */
  currentPage = 1;
  pageSize = 8;

  constructor(
    private http: HttpService,
    private auth: AuthService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.loadAppointments();
  }

  /* =============================
     Data Loading
     ============================= */

  loadAppointments(): void {
    const patientId = this.auth.getUserId();
    if (!patientId) return;

    this.isLoading = true;

    this.http.getAppointmentByPatient(patientId).subscribe({
      next: (data: Appointment[]) => {
        this.appointmentList = data || [];
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.toast.error('Unable to load appointments');
      }
    });
  }

  /* =============================
     Filtering & UI Helpers
     ============================= */

  getCountByStatus(status: string): number {
    return this.appointmentList.filter(a => a.status === status).length;
  }

  get filteredList(): Appointment[] {
    const term = this.searchTerm.toLowerCase();

    return this.appointmentList.filter(a => {
      const matchesSearch =
        !term ||
        a.doctor?.username?.toLowerCase().includes(term) ||
        a.doctor?.specialty?.toLowerCase().includes(term) ||
        a.status?.toLowerCase().includes(term);

      if (this.activeTab === 'upcoming') {
        return matchesSearch && ['SCHEDULED', 'RESCHEDULED'].includes(a.status);
      }

      if (this.activeTab === 'completed') {
        return matchesSearch && ['COMPLETED', 'MISSED'].includes(a.status);
      }

      if (this.activeTab === 'cancelled') {
        return matchesSearch && a.status === 'CANCELLED';
      }

      return matchesSearch;
    });
  }

  /* =============================
     Pagination
     ============================= */

  get paginatedList(): Appointment[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredList.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.ceil(this.filteredList.length / this.pageSize) || 1;
  }

  getPages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  /* =============================
     Actions
     ============================= */

  cancelAppointment(appointment: Appointment): void {
    if (!confirm('Are you sure you want to cancel this appointment?')) return;

    this.http.cancelAppointment(appointment.id).subscribe({
      next: () => {
        this.toast.success('Appointment cancelled successfully');
        this.loadAppointments();
      },
      error: () => {
        this.toast.error('Failed to cancel appointment');
      }
    });
  }

  /* =============================
     Status Styling (Professional)
     ============================= */

  statusBadge(status: string): string {
    switch (status) {
      case 'SCHEDULED':
        return 'badge-primary';
      case 'RESCHEDULED':
        return 'badge-info';
      case 'COMPLETED':
        return 'badge-success';
      case 'CANCELLED':
        return 'badge-danger';
      case 'MISSED':
        return 'badge-warning';
      default:
        return 'badge-secondary';
    }
  }

  statusClass(status: string): string {
    switch (status) {
      case 'SCHEDULED':
        return 'pill scheduled';
      case 'RESCHEDULED':
        return 'pill rescheduled';
      case 'COMPLETED':
        return 'pill completed';
      case 'CANCELLED':
        return 'pill cancelled';
      case 'MISSED':
        return 'pill missed';
      default:
        return 'pill';
    }
  }
}