import { DoctorAvailability } from "./doctoravailability.model";
import { User } from "./user.model";

export interface Doctor extends User 
{ specialty?: string; availability?: string; experience?: number; bio?: string; approved?: boolean; availabilitySlots?: DoctorAvailability[]; }