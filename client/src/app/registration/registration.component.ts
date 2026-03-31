import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpService } from '../../services/http.service';

@Component({
  selector: 'app-registration',
  templateUrl: './registration.component.html',
  styleUrls: ['./registration.component.scss']
})
export class RegistrationComponent implements OnInit {
  itemForm: FormGroup;
  success = '';
  error = '';
  isLoading = false;
  showAdminKey = false;

  roles = [
    { value: 'PATIENT',      label: 'Patient',       icon: 'fa-user' },
    { value: 'DOCTOR',       label: 'Doctor',        icon: 'fa-stethoscope' },
    { value: 'RECEPTIONIST', label: 'Receptionist',  icon: 'fa-headset' },
    { value: 'ADMIN',        label: 'Admin',         icon: 'fa-shield-halved' },
  ];

  constructor(private fb: FormBuilder, private http: HttpService, private router: Router) {
    this.itemForm = this.fb.group({
      username:     ['', Validators.required],
      password:     ['', [Validators.required, Validators.minLength(8)]],
      email:        ['', [Validators.required, Validators.email]],
      role:         ['', Validators.required],
      name:         [''],
      phone:        ['', [Validators.pattern(/^[0-9]{10}$/)]],
      specialty:    [''],
      availability: [''],
      age:          [''],
      gender:       [''],
      address:      [''],
      adminSetupKey:['']
    });
  }

  ngOnInit(): void {
    this.itemForm.get('role')?.valueChanges.subscribe((role: string) => {
      const specialtyCtrl = this.itemForm.get('specialty')!;
      const availCtrl     = this.itemForm.get('availability')!;
      const keyCtrl       = this.itemForm.get('adminSetupKey')!;

      specialtyCtrl.clearValidators();
      availCtrl.clearValidators();
      keyCtrl.clearValidators();

      if (role === 'DOCTOR') {
        specialtyCtrl.setValidators(Validators.required);
        availCtrl.setValidators(Validators.required);
      }
      if (role === 'ADMIN') {
        keyCtrl.setValidators(Validators.required);
        this.showAdminKey = true;
      } else {
        this.showAdminKey = false;
      }

      specialtyCtrl.updateValueAndValidity();
      availCtrl.updateValueAndValidity();
      keyCtrl.updateValueAndValidity();
    });
  }

  onSubmit() {
    if (this.itemForm.invalid) return;
    this.isLoading = true;
    this.error = '';
    this.success = '';

    const { role, adminSetupKey, ...payload } = this.itemForm.value;
    const email = payload.email;

    let req$;
    if (role === 'PATIENT')           req$ = this.http.registerPatient({ ...payload, role });
    else if (role === 'DOCTOR')       req$ = this.http.registerDoctors({ ...payload, role });
    else if (role === 'RECEPTIONIST') req$ = this.http.registerReceptionist({ ...payload, role });
    else if (role === 'ADMIN')        req$ = this.http.bootstrapAdmin({ ...payload, role }, adminSetupKey);
    else { this.isLoading = false; return; }

    req$.subscribe({
      next: () => {
        this.isLoading = false;
        if (role === 'ADMIN') {
          // Admins are auto-verified — go straight to login
          this.success = 'Admin account created! Redirecting to login...';
          setTimeout(() => this.router.navigateByUrl('/login'), 1800);
        } else {
          // All other roles need email verification
          this.success = 'Account created! A 6-digit verification code was sent to your email.';
          setTimeout(() => {
            this.router.navigate(['/otp-verify'], {
              queryParams: { mode: 'REGISTRATION', email: email }
            });
          }, 1800);
        }
      },
      error: (e: any) => {
        this.isLoading = false;
        this.error = e?.error || 'Registration failed. Please check your details.';
      }
    });
  }
}