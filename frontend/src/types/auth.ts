
export type Role =
  | "ADMIN"
  | "LECTURER"
  | "STUDENT";

export interface User {
  id: number;
  fullName: string;
  email: string;
  role: Role;
  studentCode?: string | null;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  user: User;
}
