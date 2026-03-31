import { Doctor } from "./doctor.model";
import { Patient } from "./patient.model";

export interface Appointment {
  id: number; appointmentId?: string;
  patient: Patient; doctor: Doctor;
  appointmentTime: string | Date;
  status: string; notes?: string;
  consultationNotes?: string; reason?: string;
}



