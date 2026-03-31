import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {

    // ✅ FIX 1: Call the method
    if (!this.authService.getLoginStatus) {
      this.router.navigateByUrl('/login');
      return false;
    }

    const allowed: string[] = route.data['roles'] || [];

    // ✅ FIX 2: Call the method
    const role = this.authService.getRole();

    if (allowed.length && !allowed.includes(role ?? '')) {
      this.router.navigateByUrl('/dashboard');
      return false;
    }

    return true;
  }
}