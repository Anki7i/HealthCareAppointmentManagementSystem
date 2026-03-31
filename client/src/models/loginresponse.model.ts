export interface LoginResponse {
  token: string; role: string; userId: number; customId?: string;
  username: string; name?: string; email?: string; phone?: string;
}