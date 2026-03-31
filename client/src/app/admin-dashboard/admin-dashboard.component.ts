import { Component, OnInit } from '@angular/core';
import { HttpService } from '../../services/http.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss']
})
export class AdminDashboardComponent implements OnInit {
  stats: any = {};
  patients: any[] = [];
  doctors: any[] = [];
  appointments: any[] = [];
  activeTab = 'overview';
  doctorTab = 'all';
  isLoading = true;
  isLoadingAction = false;
  searchTerm = '';

  // For inline status toggle
  pendingActionId: number | null = null;

  constructor(private http: HttpService, private toast: ToastService) {}

  ngOnInit() { this.loadAll(); }

  loadAll() {
    this.isLoading = true;
    this.loadStats();
    this.loadDoctors();
    this.loadPatients();
    this.loadAppointments();
  }

  loadStats() {
    this.http.getAdminStats().subscribe({
      next: (d: any) => { this.stats = d; },
      error: () => { this.toast.error('Failed to load statistics'); }
    });
  }

  loadDoctors() {
    this.http.getAllDoctors().subscribe({
      next: (d: any) => { this.doctors = d || []; this.isLoading = false; },
      error: () => { this.isLoading = false; }
    });
  }

  loadPatients() {
    this.http.getAllPatients().subscribe({
      next: (d: any) => { this.patients = d || []; },
      error: () => {}
    });
  }

  loadAppointments() {
    this.http.getAdminAppointments().subscribe({
      next: (d: any) => { this.appointments = d || []; },
      error: () => {}
    });
  }

  // ── Doctor Management ─────────────────────────────────────────────────────

  approveDoctor(doctor: any) {
    this.pendingActionId = doctor.id;
    this.http.approveDoctor(doctor.id).subscribe({
      next: (updated: any) => {
        this.pendingActionId = null;
        // Update inline — no full reload needed
        const idx = this.doctors.findIndex(d => d.id === doctor.id);
        if (idx !== -1) this.doctors[idx] = { ...this.doctors[idx], ...updated };
        this.toast.success(`Dr. ${doctor.username} approved`);
        this.loadStats();
      },
      error: () => { this.pendingActionId = null; this.toast.error('Failed to approve doctor'); }
    });
  }

  rejectDoctor(doctor: any) {
    if (!confirm(`Reject and deactivate Dr. ${doctor.username}?`)) return;
    this.pendingActionId = doctor.id;
    this.http.rejectDoctor(doctor.id).subscribe({
      next: (updated: any) => {
        this.pendingActionId = null;
        const idx = this.doctors.findIndex(d => d.id === doctor.id);
        if (idx !== -1) this.doctors[idx] = { ...this.doctors[idx], ...updated };
        this.toast.info(`Dr. ${doctor.username} rejected`);
        this.loadStats();
      },
      error: () => { this.pendingActionId = null; this.toast.error('Failed'); }
    });
  }

  // ── User Activate/Deactivate — FIX: update inline ─────────────────────────

  toggleUserStatus(user: any, list: any[]) {
    this.pendingActionId = user.id;
    const action$ = user.active
      ? this.http.deactivateUser(user.id)
      : this.http.activateUser(user.id);

    action$.subscribe({
      next: (updated: any) => {
        this.pendingActionId = null;
        // Inline update — reflects immediately
        const idx = list.findIndex(u => u.id === user.id);
        if (idx !== -1) list[idx] = { ...list[idx], active: updated.active };
        this.toast.success(`${user.username} ${updated.active ? 'activated' : 'deactivated'}`);
        this.loadStats();
      },
      error: () => { this.pendingActionId = null; this.toast.error('Action failed'); }
    });
  }

  // ── Filtered Lists ─────────────────────────────────────────────────────────

  get filteredDoctors() {
    const s = this.searchTerm.toLowerCase();
    let list = this.doctors;
    if (this.doctorTab === 'approved')  list = list.filter(d => d.approved && d.active);
    if (this.doctorTab === 'pending')   list = list.filter(d => !d.approved);
    if (this.doctorTab === 'inactive')  list = list.filter(d => !d.active);
    if (!s) return list;
    return list.filter(d =>
      d.username?.toLowerCase().includes(s) ||
      d.specialty?.toLowerCase().includes(s) ||
      d.name?.toLowerCase().includes(s)
    );
  }

  get filteredPatients() {
    const s = this.searchTerm.toLowerCase();
    if (!s) return this.patients;
    return this.patients.filter(p =>
      p.username?.toLowerCase().includes(s) ||
      p.email?.toLowerCase().includes(s) ||
      p.name?.toLowerCase().includes(s)
    );
  }

  get recentAppointments() {
    return this.appointments.slice(0, 10);
  }

  // ── Chart Data ─────────────────────────────────────────────────────────────

  get appointmentChartBars(): { label: string; value: number; color: string; pct: number }[] {
    const max = Math.max(
      this.stats.scheduledAppointments || 0,
      this.stats.completedAppointments || 0,
      this.stats.rescheduledAppointments || 0,
      this.stats.cancelledAppointments || 0,
      1
    );
    return [
      { label: 'Scheduled',   value: this.stats.scheduledAppointments || 0,   color: '#1d4ed8', pct: ((this.stats.scheduledAppointments || 0) / max) * 100 },
      { label: 'Completed',   value: this.stats.completedAppointments || 0,   color: '#15803d', pct: ((this.stats.completedAppointments || 0) / max) * 100 },
      { label: 'Rescheduled', value: this.stats.rescheduledAppointments || 0, color: '#d97706', pct: ((this.stats.rescheduledAppointments || 0) / max) * 100 },
      { label: 'Cancelled',   value: this.stats.cancelledAppointments || 0,   color: '#b91c1c', pct: ((this.stats.cancelledAppointments || 0) / max) * 100 },
    ];
  }

  get userDistribution(): { label: string; count: number; pct: number; color: string }[] {
    const total = (this.stats.totalPatients || 0) + (this.stats.totalDoctors || 0) + 1;
    return [
      { label: 'Patients',      count: this.stats.totalPatients || 0,  pct: ((this.stats.totalPatients || 0) / total) * 100,  color: '#1d4ed8' },
      { label: 'Doctors',       count: this.stats.totalDoctors || 0,   pct: ((this.stats.totalDoctors || 0) / total) * 100,   color: '#15803d' },
      { label: 'Active Users',  count: this.stats.activeUsers || 0,    pct: ((this.stats.activeUsers || 0) / total) * 100,    color: '#0284c7' },
    ];
  }

  get specialtyData(): { name: string; count: number }[] {
    const dist = this.stats.specialtyDistribution || {};
    return Object.entries(dist).map(([name, count]) => ({ name, count: count as number }))
      .sort((a, b) => b.count - a.count).slice(0, 6);
  }

  statusBadge(s: string) {
    const m: any = { SCHEDULED:'badge-blue', RESCHEDULED:'badge-yellow', COMPLETED:'badge-green', CANCELLED:'badge-red', MISSED:'badge-purple' };
    return m[s] || 'badge-gray';
  }
}