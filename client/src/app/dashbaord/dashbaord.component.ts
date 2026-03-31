import { Component } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({ selector:'app-dashbaord', templateUrl:'./dashbaord.component.html', styleUrls:['./dashbaord.component.scss'] })
export class DashbaordComponent {
  role: string|null;
  user: any;
  constructor(public auth: AuthService, private router: Router) {
    this.role = auth.getRole();
    this.user = auth.getUser();
    if (this.role === 'PATIENT') this.router.navigateByUrl('/patient-appointments');
    else if (this.role === 'DOCTOR') this.router.navigateByUrl('/doctor-appointments');
    else if (this.role === 'RECEPTIONIST') this.router.navigateByUrl('/receptionist-appointments');
    else if (this.role === 'ADMIN') this.router.navigateByUrl('/admin-dashboard');
  }
}