import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  IsLoggin = false;
  roleName: string | null = null;
  userName: string | null = null;
  toasts: any[] = [];
  currentRoute = '';
  sidebarOpen = false;

  constructor(
    public auth: AuthService,
    private router: Router,
    private toastSvc: ToastService
  ) {}

  ngOnInit() {
    this.auth.loggedIn$.subscribe(v => this.IsLoggin = v);
    this.auth.role$.subscribe(r => this.roleName = r);
    this.auth.user$.subscribe(u => this.userName = u?.name || u?.username || null);
    this.toastSvc.toasts$.subscribe(t => this.toasts = t);
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe((e: any) => {
        this.currentRoute = e.url;
        this.sidebarOpen = false;
      });
    if (!this.auth.isLoggedIn) this.router.navigateByUrl('/login');
  }

  logout() { this.auth.logout(); }
  removeToast(id: number) { this.toastSvc.remove(id); }
  isActive(p: string) { return this.currentRoute.startsWith(p); }

  get navLinks(): any[] {
    if (this.roleName === 'PATIENT') return [
      { path: '/patient-appointments', icon: 'fa-calendar-check',  label: 'My Appointments' },
      { path: '/patient-schedule',     icon: 'fa-calendar-plus',   label: 'Book Appointment' },
      { path: '/patient-records',      icon: 'fa-file-medical',    label: 'Medical Records' },
      { path: '/patient-profile',      icon: 'fa-user-circle',     label: 'Profile' },
    ];
    if (this.roleName === 'DOCTOR') return [
      { path: '/doctor-appointments',  icon: 'fa-calendar-check',  label: 'Appointments' },
      { path: '/doctor-availability',  icon: 'fa-clock',           label: 'Availability' },
      { path: '/patient-profile',      icon: 'fa-user-circle',     label: 'Profile' },
    ];
    if (this.roleName === 'RECEPTIONIST') return [
      { path: '/receptionist-appointments',    icon: 'fa-list',              label: 'Appointments' },
      { path: '/receptionist-schedule',        icon: 'fa-calendar-plus',     label: 'Schedule' },
      { path: '/receptionist-medical-records', icon: 'fa-file-medical',      label: 'Patient Records' },
      { path: '/patient-profile',              icon: 'fa-user-circle',       label: 'Profile' },
    ];
    if (this.roleName === 'ADMIN') return [
      { path: '/admin-dashboard', icon: 'fa-chart-pie',   label: 'Dashboard' },
      { path: '/patient-profile', icon: 'fa-user-circle', label: 'Profile' },
    ];
    return [];
  }

  get avatarColor(): string {
    const m: any = {
      PATIENT:      '#6366f1',
      DOCTOR:       '#059669',
      RECEPTIONIST: '#d97706',
      ADMIN:        '#7c3aed'
    };
    return m[this.roleName || ''] || '#6366f1';
  }

  get pageTitle(): string {
    const map: any = {
      '/patient-appointments':    'My Appointments',
      '/patient-schedule':        'Book Appointment',
      '/patient-records':         'Medical Records',
      '/patient-profile':         'My Profile',
      '/doctor-appointments':     'Appointments',
      '/doctor-availability':     'Availability',
      '/receptionist-appointments':    'Appointments',
      '/receptionist-schedule':        'Schedule Appointment',
      '/receptionist-medical-records': 'Patient Medical Records',
      '/admin-dashboard': 'Dashboard',
      '/login':           'Sign In',
      '/registration':    'Create Account',
      '/otp-verify':      'Verify OTP',
    };
    for (const key of Object.keys(map)) {
      if (this.currentRoute.startsWith(key)) return map[key];
    }
    return 'HealthCare HMS';
  }

  get roleLabel(): string {
    const m: any = {
      PATIENT: 'Patient', DOCTOR: 'Doctor',
      RECEPTIONIST: 'Receptionist', ADMIN: 'Admin'
    };
    return m[this.roleName || ''] || '';
  }

  get toastIcon(): any {
    return {
      success: 'fa-circle-check',
      error:   'fa-circle-xmark',
      info:    'fa-circle-info'
    };
  }
}