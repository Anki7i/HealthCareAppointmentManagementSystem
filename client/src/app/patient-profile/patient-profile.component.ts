import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { HttpService } from '../../services/http.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-patient-profile',
  templateUrl: './patient-profile.component.html',
  styleUrls: ['./patient-profile.component.scss']
})
export class PatientProfileComponent implements OnInit {
  profileForm: FormGroup;
  user: any = null;
  isLoading = false;
  isSaving = false;
  role = '';

  constructor(private fb: FormBuilder, private http: HttpService, private auth: AuthService, private toast: ToastService) {
    this.profileForm = this.fb.group({
      name: [''], email: [''], phone: [''],
      age: [''], gender: [''], address: [''],
      specialty: [''], bio: [''], experience: [''],
      deskInfo: ['']
    });
  }

  ngOnInit() {
    this.role = this.auth.getRole() || '';
    this.loadProfile();
  }

  loadProfile() {
    this.isLoading = true;
    const userId = this.auth.getUserId();
    this.http.getProfile(userId).subscribe({
      next: (d: any) => {
        this.user = d;
        this.profileForm.patchValue({
          name: d.name || '',
          email: d.email || '',
          phone: d.phone || '',
          age: d.age || '',
          gender: d.gender || '',
          address: d.address || '',
          specialty: d.specialty || '',
          bio: d.bio || '',
          experience: d.experience || '',
          deskInfo: d.deskInfo || ''
        });
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  saveProfile() {
    this.isSaving = true;
    this.http.updateProfile(this.auth.getUserId(), this.profileForm.value).subscribe({
      next: (d: any) => {
        this.isSaving = false;
        this.user = d;
        if (d.name) this.auth.saveUserName(d.name);
        if (d.email) this.auth.saveUserEmail(d.email);
        this.toast.success('Profile updated successfully!');
      },
      error: (e: any) => {
        this.isSaving = false;
        this.toast.error(e?.error || 'Failed to update profile');
      }
    });
  }

  getAvatarLetter() {
    return (this.user?.name || this.user?.username || 'U').charAt(0).toUpperCase();
  }
}