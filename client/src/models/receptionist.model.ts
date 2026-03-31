import { User } from "./user.model";

export interface Receptionist extends User { deskInfo?: string; department?: string; }