import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
export interface Toast { id: number; message: string; type: 'success'|'error'|'info'; }
@Injectable({ providedIn: 'root' })
export class ToastService {
  private _toasts = new BehaviorSubject<Toast[]>([]);
  toasts$ = this._toasts.asObservable();
  private n = 0;
  remove: any;
  show(message: string, type: Toast['type'] = 'info') {
    const id = ++this.n;
    this._toasts.next([...this._toasts.value, { id, message, type }]);
    setTimeout(() => this.dismiss(id), 4500);
  }
  success(m: string) { this.show(m, 'success'); }
  error(m: string)   { this.show(m, 'error'); }
  info(m: string)    { this.show(m, 'info'); }
  dismiss(id: number) { this._toasts.next(this._toasts.value.filter(t => t.id !== id)); }
}