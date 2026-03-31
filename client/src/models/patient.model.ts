import { User } from "./user.model";

export interface Patient extends User { age?: number; gender?: string; address?: string; bloodGroup?: string; }
