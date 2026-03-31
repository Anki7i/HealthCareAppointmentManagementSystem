import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';
import { LoginResponse } from '../models/loginresponse.model';


const KEY_TOKEN   = 'hms_token';
const KEY_ROLE    = 'hms_role';
const KEY_USERID  = 'hms_userId';
const KEY_CUSTID  = 'hms_customId';
const KEY_USER    = 'hms_user';
const KEY_NAME    = 'hms_name';
const KEY_EMAIL   = 'hms_email';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _role    = new BehaviorSubject<string|null>(localStorage.getItem(KEY_ROLE));
  private _loggedIn = new BehaviorSubject<boolean>(!!localStorage.getItem(KEY_TOKEN));
  private _user    = new BehaviorSubject<LoginResponse|null>(this.loadUser());

  role$    = this._role.asObservable();
  loggedIn$ = this._loggedIn.asObservable();
  user$    = this._user.asObservable();

  constructor(private router: Router) {}

  private loadUser(): LoginResponse | null {
    const s = localStorage.getItem(KEY_USER);
    return s ? JSON.parse(s) : null;
  }

  login(data: LoginResponse): void {
    localStorage.setItem(KEY_TOKEN,  data.token);
    localStorage.setItem(KEY_ROLE,   data.role);
    localStorage.setItem(KEY_USERID, String(data.userId));
    localStorage.setItem(KEY_CUSTID, data.customId || '');
    localStorage.setItem(KEY_USER,   JSON.stringify(data));
    if (data.name)  localStorage.setItem(KEY_NAME,  data.name);
    if (data.email) localStorage.setItem(KEY_EMAIL, data.email);
    this._loggedIn.next(true);
    this._role.next(data.role);
    this._user.next(data);
  }

  logout(): void {
    [KEY_TOKEN, KEY_ROLE, KEY_USERID, KEY_CUSTID, KEY_USER, KEY_NAME, KEY_EMAIL]
      .forEach(k => localStorage.removeItem(k));
    this._loggedIn.next(false);
    this._role.next(null);
    this._user.next(null);
    this.router.navigateByUrl('/login');
  }

  getToken(): string | null  { return localStorage.getItem(KEY_TOKEN); }
  getRole():  string | null  { return localStorage.getItem(KEY_ROLE); }
  getUserId(): number        { return parseInt(localStorage.getItem(KEY_USERID) || '0', 10); }
  getCustomId(): string|null { return localStorage.getItem(KEY_CUSTID); }
  getUser(): LoginResponse|null { return this.loadUser(); }
  get isLoggedIn(): boolean  { return !!localStorage.getItem(KEY_TOKEN); }

  // Legacy compat
  get getLoginStatus(): boolean { return this.isLoggedIn; }
  saveToken(t: string)  { localStorage.setItem(KEY_TOKEN, t); this._loggedIn.next(true); }
  SetRole(r: any)       { localStorage.setItem(KEY_ROLE, r); this._role.next(r); }
  saveUserId(id: string){ localStorage.setItem(KEY_USERID, id); }
  saveCustomId(id: string){ localStorage.setItem(KEY_CUSTID, id); }
  saveUserName(n: string){ localStorage.setItem(KEY_NAME, n); }
  saveUserEmail(e: string){ localStorage.setItem(KEY_EMAIL, e); }
  getUserName(): string|null  { return localStorage.getItem(KEY_NAME); }
  getUserEmail(): string|null { return localStorage.getItem(KEY_EMAIL); }
}