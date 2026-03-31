import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpService } from '../../services/http.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-otp-verify',
  templateUrl: './otp-verify.component.html',
  styleUrls: ['./otp-verify.component.scss']
})
export class OtpVerifyComponent implements OnInit, OnDestroy {

  mode: 'LOGIN' | 'REGISTRATION' = 'LOGIN';

  // Step tracking
  step: 1 | 2 = 1;

  // Forms
  emailForm: FormGroup;
  otpForm:   FormGroup;

  // State
  isLoading   = false;
  isResending = false;
  error       = '';
  success     = '';
  maskedEmail = '';
  emailValue  = '';
  validMins   = 5;

  // Timer
  timeLeft    = 0;
  timerLabel  = '';
  private timerRef: any;

  constructor(
    private fb: FormBuilder,
    private http: HttpService,
    private auth: AuthService,
    private toast: ToastService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.emailForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
    this.otpForm = this.fb.group({
      d0: ['', [Validators.required, Validators.pattern(/^\d$/)]],
      d1: ['', [Validators.required, Validators.pattern(/^\d$/)]],
      d2: ['', [Validators.required, Validators.pattern(/^\d$/)]],
      d3: ['', [Validators.required, Validators.pattern(/^\d$/)]],
      d4: ['', [Validators.required, Validators.pattern(/^\d$/)]],
      d5: ['', [Validators.required, Validators.pattern(/^\d$/)]],
    });
  }

  ngOnInit() {
    const mode = this.route.snapshot.queryParamMap.get('mode');
    const email = this.route.snapshot.queryParamMap.get('email');

    if (mode === 'REGISTRATION') {
      this.mode = 'REGISTRATION';
      if (email) {
        this.emailValue = email;
        this.maskedEmail = this.maskEmail(email);
        this.step = 2;
        this.startTimer();
        this.success = 'A verification code was sent to your email during registration.';
      }
    }
  }

  ngOnDestroy() { clearInterval(this.timerRef); }

  // ── Step 1: Send OTP ────────────────────────────────────────────────────

  sendOtp() {
    if (this.emailForm.invalid) return;
    this.isLoading = true;
    this.error = '';
    const email = this.emailForm.value.email.trim().toLowerCase();

    this.http.sendOtp(email, this.mode).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.emailValue = email;
        this.maskedEmail = this.maskEmail(email);
        this.validMins = res.expiresInMinutes || 5;
        this.step = 2;
        this.startTimer();
        this.toast.info('OTP sent! Check your email.');
      },
      error: (e: any) => {
        this.isLoading = false;
        this.error = e?.error?.message || e?.error || 'Failed to send OTP';
      }
    });
  }

  // ── Step 2: Verify OTP ──────────────────────────────────────────────────

  get otpString(): string {
    const v = this.otpForm.value;
    return `${v.d0}${v.d1}${v.d2}${v.d3}${v.d4}${v.d5}`;
  }

  verifyOtp() {
    if (this.otpForm.invalid) return;
    this.isLoading = true;
    this.error = '';

    this.http.verifyOtp(this.emailValue, this.otpString, this.mode).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        clearInterval(this.timerRef);

        if (this.mode === 'LOGIN') {
          // JWT issued — log in
          this.auth.login(res);
          this.auth.saveToken(res.token);
          this.auth.SetRole(res.role);
          this.auth.saveUserId(String(res.userId));
          if (res.customId) this.auth.saveCustomId(res.customId);
          if (res.name)  this.auth.saveUserName(res.name);
          if (res.email) this.auth.saveUserEmail(res.email);
          this.toast.success('Login successful!');
          this.redirectByRole(res.role);
        } else {
          // Email verified
          this.toast.success('Email verified! You can now log in.');
          this.router.navigateByUrl('/login');
        }
      },
      error: (e: any) => {
        this.isLoading = false;
        this.error = e?.error?.message || e?.error || 'Invalid or expired OTP';
      }
    });
  }

  // ── Resend OTP ──────────────────────────────────────────────────────────

  resendOtp() {
    if (this.timeLeft > 0 || this.isResending) return;
    this.isResending = true;
    this.error = '';

    this.http.resendOtp(this.emailValue, this.mode).subscribe({
      next: (res: any) => {
        this.isResending = false;
        this.otpForm.reset();
        this.startTimer();
        this.toast.info('New OTP sent to your email.');
      },
      error: (e: any) => {
        this.isResending = false;
        this.error = e?.error?.message || e?.error || 'Failed to resend OTP';
      }
    });
  }

  // ── OTP digit input navigation ──────────────────────────────────────────

  onDigitInput(event: Event, index: number) {
    const input = event.target as HTMLInputElement;
    const val = input.value.replace(/\D/g, '');
    input.value = val ? val[val.length - 1] : '';

    const fieldName = `d${index}`;
    this.otpForm.get(fieldName)?.setValue(input.value);

    // Auto-advance
    if (input.value && index < 5) {
      const next = document.getElementById(`otp-d${index + 1}`);
      if (next) (next as HTMLInputElement).focus();
    }
  }

  onDigitKeydown(event: KeyboardEvent, index: number) {
    if (event.key === 'Backspace') {
      const fieldName = `d${index}`;
      const val = this.otpForm.get(fieldName)?.value;
      if (!val && index > 0) {
        const prev = document.getElementById(`otp-d${index - 1}`);
        if (prev) (prev as HTMLInputElement).focus();
      }
    }
    if (event.key === 'ArrowLeft' && index > 0) {
      const prev = document.getElementById(`otp-d${index - 1}`);
      if (prev) (prev as HTMLInputElement).focus();
    }
    if (event.key === 'ArrowRight' && index < 5) {
      const next = document.getElementById(`otp-d${index + 1}`);
      if (next) (next as HTMLInputElement).focus();
    }
  }

  onPaste(event: ClipboardEvent) {
    event.preventDefault();
    const pasted = event.clipboardData?.getData('text')?.replace(/\D/g, '') || '';
    const digits = pasted.slice(0, 6).split('');
    digits.forEach((d, i) => {
      this.otpForm.get(`d${i}`)?.setValue(d);
      const el = document.getElementById(`otp-d${i}`);
      if (el) (el as HTMLInputElement).value = d;
    });
    const lastFilled = Math.min(digits.length - 1, 5);
    const el = document.getElementById(`otp-d${lastFilled}`);
    if (el) (el as HTMLInputElement).focus();
  }

  // ── Timer ───────────────────────────────────────────────────────────────

  private startTimer() {
    clearInterval(this.timerRef);
    this.timeLeft = this.validMins * 60;
    this.updateLabel();
    this.timerRef = setInterval(() => {
      this.timeLeft = Math.max(0, this.timeLeft - 1);
      this.updateLabel();
    }, 1000);
  }

  private updateLabel() {
    const m = Math.floor(this.timeLeft / 60);
    const s = this.timeLeft % 60;
    this.timerLabel = `${m}:${s.toString().padStart(2, '0')}`;
  }

  // ── Helpers ─────────────────────────────────────────────────────────────

  private redirectByRole(role: string) {
    if (role === 'PATIENT')      this.router.navigateByUrl('/patient-appointments');
    else if (role === 'DOCTOR')  this.router.navigateByUrl('/doctor-appointments');
    else if (role === 'RECEPTIONIST') this.router.navigateByUrl('/receptionist-appointments');
    else if (role === 'ADMIN')   this.router.navigateByUrl('/admin-dashboard');
    else this.router.navigateByUrl('/dashboard');
  }

  private maskEmail(email: string): string {
    if (!email?.includes('@')) return '***';
    const [local, domain] = email.split('@');
    return local.slice(0, 2) + '***@' + domain;
  }

  goToLogin() { this.router.navigateByUrl('/login'); }
  goBack()    { this.step = 1; this.error = ''; this.otpForm.reset(); clearInterval(this.timerRef); }
}
