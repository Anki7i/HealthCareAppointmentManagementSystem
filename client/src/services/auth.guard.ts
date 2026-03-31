import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}
  canActivate(route: ActivatedRouteSnapshot): boolean {
    if (!this.auth.isLoggedIn) { this.router.navigateByUrl('/login'); return false; }
    const allowed: string[] = route.data['roles'] || [];
    const role = this.auth.getRole() || '';
    if (allowed.length && !allowed.includes(role)) { this.router.navigateByUrl('/unauthorized'); return false; }
    return true;
  }
}