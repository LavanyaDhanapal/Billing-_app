import axios from "axios";
import type { User, LoginResponse } from "../types/User";

// ✅ Re-export for isolatedModules
export type { User };

const BASE_URL = "http://localhost:3001/api/user";

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role: string;
  companyId: number;
}

export interface ApiResponse<T = any> {
  success?: boolean;
  message?: string;
  users?: T[];
  user?: T;
  token?: string;
  [key: string]: any;
}

export const registerUser = async (
  data: RegisterData
): Promise<ApiResponse> => {
  try {
    const res = await axios.post<ApiResponse>(`${BASE_URL}/register`, data);
    return res.data;
  } catch (error: any) {
    return (
      error.response?.data || {
        success: false,
        message: "Registration failed",
      }
    );
  }
};

export const loginUser = async (
  data: Pick<RegisterData, "email" | "password">
): Promise<LoginResponse> => {
  try {
    const res = await axios.post<LoginResponse>(`${BASE_URL}/login`, data);
    return res.data;
  } catch (error: any) {
    throw (
      error.response?.data || {
        message: "Login failed",
      }
    );
  }
};

// 🔹 Added <ApiResponse<User>> so `.users` is recognized
export const getAllUsers = async (
  tenantId: string,
  token: string
): Promise<{ success: boolean; data: User[]; message?: string }> => {
  try {
    const res = await axios.get<ApiResponse<User>>(
      `${BASE_URL}/users/all-tenants`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (Array.isArray(res.data)) {
      return { success: true, data: res.data as unknown as User[] };
    }

    return { success: true, data: res.data?.users || [] };
  } catch (error: any) {
    return {
      success: false,
      message:
        error.response?.data?.message ||
        "Unable to fetch all tenant users",
      data: [],
    };
  }
};

export const getUser = async (
  tenantId: string,
  userId: number,
  token: string
): Promise<ApiResponse<User>> => {
  try {
    const res = await axios.get<ApiResponse<User>>(
      `${BASE_URL}/${tenantId}/users/${userId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return res.data;
  } catch (error: any) {
    return {
      success: false,
      message:
        error.response?.data?.message || "Unable to fetch user",
    };
  }
};

export const updateUser = async (
  tenantId: string,
  userId: number,
  updates: Partial<{ name: string; role: string }>,
  token: string
): Promise<ApiResponse> => {
  try {
    const res = await axios.put<ApiResponse>(
      `${BASE_URL}/${tenantId}/users/${userId}`,
      updates,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return res.data;
  } catch (error: any) {
    return {
      success: false,
      message:
        error.response?.data?.message || "Unable to update user",
    };
  }
};

export const deleteUser = async (
  tenantId: string,
  userId: number,
  token: string
): Promise<ApiResponse> => {
  try {
    const res = await axios.delete<ApiResponse>(
      `${BASE_URL}/${tenantId}/users/${userId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return res.data;
  } catch (error: any) {
    return {
      success: false,
      message:
        error.response?.data?.message || "Unable to delete user",
    };
  }
};

export const getAllTenantUsers = async (
  token: string
): Promise<User[]> => {
  try {
    const res = await axios.get<ApiResponse<User[]>>(
      `${BASE_URL}/all-tenants/users`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    return Array.isArray(res.data.users)
      ? res.data.users.flat()
      : [];
  } catch {
    return [];
  }
};
