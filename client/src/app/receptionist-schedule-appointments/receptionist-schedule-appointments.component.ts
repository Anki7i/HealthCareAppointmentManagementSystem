import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { HttpService } from '../../services/http.service';
import { ToastService } from '../../services/toast.service';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-receptionist-schedule-appointments',
  templateUrl: './receptionist-schedule-appointments.component.html',
  styleUrls: ['./receptionist-schedule-appointments.component.scss'],
  providers: [DatePipe]
})
export class ReceptionistScheduleComponent implements OnInit {
  itemForm: FormGroup;
  responseMessage = '';
  errorMessage = '';
  isLoading = false;

  // Patient autocomplete
  patientSearch = '';
  patientResults: any[] = [];
  selectedPatient: any = null;
  showPatientDropdown = false;
  isSearchingPatients = false;
  private patientSearch$ = new Subject<string>();

  // Doctor autocomplete
  doctorSearch = '';
  doctorResults: any[] = [];
  selectedDoctor: any = null;
  showDoctorDropdown = false;
  isSearchingDoctors = false;
  private doctorSearch$ = new Subject<string>();

  minDateTime: string;

  constructor(
    private fb: FormBuilder,
    private http: HttpService,
    private toast: ToastService,
    private datePipe: DatePipe
  ) {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 30);
    this.minDateTime = now.toISOString().slice(0, 16);

    this.itemForm = this.fb.group({
      patientId:  ['', Validators.required],
      doctorId:   ['', Validators.required],
      time:       ['', Validators.required]
    });
  }

  ngOnInit() {
    // Patient search with debounce
    this.patientSearch$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap(q => {
          if (q.length < 2) { this.patientResults = []; return []; }
          this.isSearchingPatients = true;
          return this.http.searchPatients(q);
        })
      )
      .subscribe({
        next: (res: any) => {
          this.patientResults = res || [];
          this.isSearchingPatients = false;
          this.showPatientDropdown = true;
        },
        error: () => { this.isSearchingPatients = false; }
      });

    // Doctor search with debounce
    this.doctorSearch$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap(q => {
          this.isSearchingDoctors = true;
          return this.http.searchDoctorsForReceptionist(q.length >= 2 ? q : '');
        })
      )
      .subscribe({
        next: (res: any) => {
          this.doctorResults = res || [];
          this.isSearchingDoctors = false;
          this.showDoctorDropdown = true;
        },
        error: () => { this.isSearchingDoctors = false; }
      });

    // Load all doctors on init for the dropdown
    this.http.searchDoctorsForReceptionist('').subscribe({
      next: (d: any) => { this.doctorResults = d || []; }
    });
  }

  onPatientInputChange() {
    this.selectedPatient = null;
    this.itemForm.patchValue({ patientId: '' });
    this.patientSearch$.next(this.patientSearch);
  }

  onDoctorInputChange() {
    this.selectedDoctor = null;
    this.itemForm.patchValue({ doctorId: '' });
    this.doctorSearch$.next(this.doctorSearch);
  }

  selectPatient(p: any) {
    this.selectedPatient = p;
    this.patientSearch = p.name || p.username;
    this.itemForm.patchValue({ patientId: p.id });
    this.showPatientDropdown = false;
    this.patientResults = [];
  }

  selectDoctor(d: any) {
    this.selectedDoctor = d;
    this.doctorSearch = `Dr. ${d.name || d.username}${d.specialty ? ' — ' + d.specialty : ''}`;
    this.itemForm.patchValue({ doctorId: d.id });
    this.showDoctorDropdown = false;
  }

  showDoctorList() {
    this.showDoctorDropdown = true;
    if (!this.doctorResults.length) {
      this.http.searchDoctorsForReceptionist('').subscribe({ next: (d: any) => { this.doctorResults = d || []; } });
    }
  }

  closeDoctorDropdown() { setTimeout(() => { this.showDoctorDropdown = false; }, 200); }
  closePatientDropdown() { setTimeout(() => { this.showPatientDropdown = false; }, 200); }

  onSubmit() {
    if (this.itemForm.invalid) return;
    this.isLoading = true;
    this.responseMessage = '';
    this.errorMessage = '';

    // use legacy ID-based endpoint (IDs set by select)
    const formattedTime = this.datePipe.transform(this.itemForm.value.time, 'yyyy-MM-dd HH:mm:ss') || '';
    const payload = {
      patientId: this.itemForm.value.patientId,
      doctorId: this.itemForm.value.doctorId,
      time: formattedTime
    };

    this.http.ScheduleAppointmentByReceptionist(payload).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.responseMessage = `Appointment scheduled successfully. ID: ${res.appointmentId || res.id}`;
        this.toast.success('Appointment scheduled');
        this.resetForm();
      },
      error: (e: any) => {
        this.isLoading = false;
        this.errorMessage = e?.error || 'Failed to schedule appointment';
        this.toast.error(this.errorMessage);
      }
    });
  }

  resetForm() {
    this.itemForm.reset();
    this.selectedPatient = null;
    this.selectedDoctor = null;
    this.patientSearch = '';
    this.doctorSearch = '';
    this.patientResults = [];
  }
}