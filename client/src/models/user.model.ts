export interface User {
  id: number;
  customId: string;
  username: string;
  email: string;
  phone?: string;
  name?: string;
  role: 'PATIENT' | 'DOCTOR' | 'RECEPTIONIST' | 'ADMIN';
  active: boolean;
}