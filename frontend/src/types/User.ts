export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  companyId: number;
  tenantId?: string;
  companyName?: string;
}

export interface LoginResponse {
  success: boolean;
  message?: string;
  token?: string;
  user?: User;
}