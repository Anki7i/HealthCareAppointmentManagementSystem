import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpService } from '../../services/http.service';
import { AuthService } from '../../services/auth.service';

@Component({ selector: 'app-login', templateUrl: './login.component.html', styleUrls: ['./login.component.scss'] })
export class LoginComponent implements OnInit {
  itemForm: FormGroup;
  errorMessage = '';
  notVerified  = false;
  lastEmail    = '';
  isLoading    = false;
  showPwd      = false;

  features = [
    { icon:'fa-calendar-check', title:'Smart Scheduling',       body:'Book appointments in seconds with intelligent doctor availability matching' },
    { icon:'fa-file-medical',   title:'Digital Health Records', body:'Access complete medical history, prescriptions, and diagnoses anytime' },
    { icon:'fa-shield-halved',  title:'OTP Authentication',     body:'Two-factor OTP login for enhanced account security' },
    { icon:'fa-user-doctor',    title:'Expert Physicians',      body:'Connect with verified, approved doctors across all specializations' },
  ];

  constructor(private fb: FormBuilder, private http: HttpService, private auth: AuthService, private router: Router) {
    this.itemForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }
  ngOnInit() {}

  onSubmit() {
    if (this.itemForm.invalid) return;
    this.isLoading = true;
    this.errorMessage = '';
    this.notVerified  = false;

    this.http.login(this.itemForm.value).subscribe({
      next: (d: any) => {
        this.auth.login(d);
        this.auth.saveToken(d.token); this.auth.SetRole(d.role);
        this.auth.saveUserId(String(d.userId));
        if (d.customId) this.auth.saveCustomId(d.customId);
        if (d.name)  this.auth.saveUserName(d.name);
        if (d.email) this.auth.saveUserEmail(d.email);
        this.lastEmail = d.email || '';
        this.isLoading = false;
        const r = d.role;
        if (r === 'PATIENT')      this.router.navigateByUrl('/patient-appointments');
        else if (r === 'DOCTOR')  this.router.navigateByUrl('/doctor-appointments');
        else if (r === 'RECEPTIONIST') this.router.navigateByUrl('/receptionist-appointments');
        else if (r === 'ADMIN')   this.router.navigateByUrl('/admin-dashboard');
        else this.router.navigateByUrl('/dashboard');
      },
      error: (e: any) => {
        this.isLoading = false;
        const body = e?.error || '';
        if (typeof body === 'string' && body.includes('EMAIL_NOT_VERIFIED')) {
          this.notVerified = true;
          // Try to extract email from error or use username (best-effort)
          this.lastEmail = '';
        } else {
          this.errorMessage = typeof body === 'string' ? body : 'Invalid username or password.';
        }
      }
    });
  }
}