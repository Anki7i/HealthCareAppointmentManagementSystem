import { Component, OnInit } from '@angular/core';
import { HttpService } from '../../services/http.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({ selector:'app-patient-appointments', templateUrl:'./patient-appointments.component.html', styleUrls:['./patient-appointments.component.scss'] })
export class PatientScheduleComponent implements OnInit {
  appointmentList: any[] = [];
  isLoading = false;
  activeTab = 'all';
  searchTerm = '';
  currentPage = 1;
  pageSize = 8;

  constructor(private http: HttpService, private auth: AuthService, private toast: ToastService) {}
  ngOnInit() { this.getAppointments(); }

  getAppointments() {
    const id = this.auth.getUserId();
    if(!id) return;
    this.isLoading = true;
    this.http.getAppointmentByPatient(id).subscribe({
      next:(d:any)=>{ this.appointmentList=d||[]; this.isLoading=false; },
      error:()=>{ this.isLoading=false; }
    });
  }

  getCountByStatus(s:string) { return this.appointmentList.filter(a=>a.status===s).length; }

  get filteredList() {
    return this.appointmentList.filter(a => {
      const s = this.searchTerm.toLowerCase();
      const m = !s || a.doctor?.username?.toLowerCase().includes(s) || a.status?.toLowerCase().includes(s) || a.doctor?.specialty?.toLowerCase().includes(s);
      if(this.activeTab==='upcoming')  return m && ['SCHEDULED','RESCHEDULED'].includes(a.status);
      if(this.activeTab==='completed') return m && ['COMPLETED','MISSED'].includes(a.status);
      if(this.activeTab==='cancelled') return m && a.status==='CANCELLED';
      return m;
    });
  }
  get paginatedList() { const s=(this.currentPage-1)*this.pageSize; return this.filteredList.slice(s,s+this.pageSize); }
  get totalPages() { return Math.ceil(this.filteredList.length/this.pageSize); }
  getPages() { return Array.from({length:this.totalPages},(_,i)=>i+1); }

  cancelAppointment(appt:any) {
    if(!confirm('Cancel this appointment?')) return;
    this.http.cancelAppointment(appt.id).subscribe({
      next:()=>{ this.toast.success('Appointment cancelled'); this.getAppointments(); },
      error:()=>this.toast.error('Failed to cancel')
    });
  }

  statusBadge(s:string) {
    const m:any={SCHEDULED:'badge-blue',RESCHEDULED:'badge-yellow',COMPLETED:'badge-green',CANCELLED:'badge-red',MISSED:'badge-purple'};
    return m[s]||'badge-gray';
  }
}