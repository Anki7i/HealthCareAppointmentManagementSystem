import { Component, OnInit } from '@angular/core';
import { HttpService } from '../../services/http.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-schedule-appointment',
  templateUrl: './schedule-appointment.component.html',
  styleUrls: ['./schedule-appointment.component.scss'],
  providers: [DatePipe]
})
export class ScheduleAppointmentComponent implements OnInit {
  itemForm: FormGroup;
  successMessage = '';
  errorMessage = '';
  isLoading = false;
  isLoadingDoctors = false;
  doctors: any[] = [];
  selectedDoctor: any = null;
  docSearch = '';
  minDateTime: string;

  constructor(public httpService: HttpService, private fb: FormBuilder, private datePipe: DatePipe) {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 30);
    this.minDateTime = now.toISOString().slice(0, 16);

    this.itemForm = this.fb.group({
      patientId: ['', Validators.required],
      doctorId: ['', Validators.required],
      time: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    const userId = localStorage.getItem('userId');
    if (userId) this.itemForm.patchValue({ patientId: userId });
    this.loadDoctors();
  }

  loadDoctors() {
    this.isLoadingDoctors = true;
    this.httpService.getDoctors().subscribe({
      next: (data: any) => { this.doctors = data || []; this.isLoadingDoctors = false; },
      error: () => { this.isLoadingDoctors = false; }
    });
  }

  get filteredDoctors() {
    const s = this.docSearch.toLowerCase();
    return !s ? this.doctors : this.doctors.filter(d =>
      d.username?.toLowerCase().includes(s) || d.specialty?.toLowerCase().includes(s));
  }

  selectDoctor(doc: any) {
    this.selectedDoctor = doc;
    this.itemForm.patchValue({ doctorId: doc.id });
  }

  onSubmit() {
    if (this.itemForm.invalid) return;
    this.isLoading = true;
    this.successMessage = '';
    this.errorMessage = '';
    const formattedTime = this.datePipe.transform(this.itemForm.controls['time'].value, 'yyyy-MM-dd HH:mm:ss');
    const payload = { ...this.itemForm.value, time: formattedTime };
    this.httpService.ScheduleAppointment(payload).subscribe({
      next: () => {
        this.isLoading = false;
        this.successMessage = 'Appointment booked successfully! The doctor has been notified.';
        this.itemForm.patchValue({ time: '' });
        this.selectedDoctor = null;
        this.itemForm.patchValue({ doctorId: '' });
      },
      error: (err: any) => {
        this.isLoading = false;
        this.errorMessage = err?.error || 'Failed to book. Please try again.';
      }
    });
  }
}