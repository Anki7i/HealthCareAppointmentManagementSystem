import { Appointment } from "./appointment.model";
import { Doctor } from "./doctor.model";
import { Patient } from "./patient.model";

export interface MedicalRecord {
  id: number; patient?: Patient; doctor?: Doctor; appointment?: Appointment;
  diagnosis?: string; description?: string; medicines?: string;
  precautions?: string; prescription?: string; notes?: string;
  recordDate?: string; locked?: boolean;
}