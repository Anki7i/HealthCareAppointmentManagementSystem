import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpService } from '../../services/http.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-doctor-availability',
  templateUrl: './doctor-availability.component.html',
  styleUrls: ['./doctor-availability.component.scss']
})
export class DoctorAvailabilityComponent implements OnInit {
  itemForm: FormGroup;
  isLoading = false;
  savedSlots: any[] = [];
  slots: { dayOfWeek: string; startTime: string; endTime: string }[] = [];
  days = ['MON','TUE','WED','THU','FRI','SAT','SUN'];
  times = ['06:00','07:00','08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00','21:00'];

  constructor(private fb: FormBuilder, private http: HttpService, private auth: AuthService, private toast: ToastService) {
    this.itemForm = this.fb.group({ availability: ['', Validators.required] });
  }
  ngOnInit() { this.loadSlots(); }

  loadSlots() {
    this.http.getAvailabilitySlots(this.auth.getUserId()).subscribe({
      next: (d: any) => { this.savedSlots = d || []; },
      error: () => {}
    });
  }

  addSlot() { this.slots.push({ dayOfWeek: 'MON', startTime: '09:00', endTime: '17:00' }); }
  removeSlot(i: number) { this.slots.splice(i, 1); }

  saveSlots() {
    if (!this.slots.length) return;
    this.isLoading = true;
    this.http.updateAvailabilitySlots(this.auth.getUserId(), this.slots).subscribe({
      next: (d: any) => {
        this.savedSlots = d || [];
        this.slots = [];
        this.isLoading = false;
        this.toast.success('Availability saved!');
      },
      error: () => { this.isLoading = false; this.toast.error('Failed to save'); }
    });
  }

  onSubmit() {
    if (this.itemForm.invalid) return;
    this.isLoading = true;
    this.http.updateDoctorAvailability(this.auth.getUserId(), this.itemForm.value.availability).subscribe({
      next: () => { this.isLoading = false; this.toast.success('Availability note updated!'); this.itemForm.reset(); },
      error: () => { this.isLoading = false; this.toast.error('Failed to update'); }
    });
  }

  dayLabel(d: string) {
    const m:any={MON:'Monday',TUE:'Tuesday',WED:'Wednesday',THU:'Thursday',FRI:'Friday',SAT:'Saturday',SUN:'Sunday'};
    return m[d]||d;
  }
}