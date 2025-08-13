import { Request, Response } from "express";
import {
  registerUser,
  loginUser,
  getAllUsers,
  getUsers,
  updateUser,
  deleteUser,
  getAllTenantUsersService
} from "../services/user.service";

// 🔐 Register a new user
export const register = async (req: Request, res: Response) => {
  try {
    const result = await registerUser(req.body);
    if (result.success) {
      return res.status(201).json(result);
    } else {
      return res.status(400).json(result);
    }
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// 🔐 Login user
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const result = await loginUser(email, password);
    if (result.success) {
      return res.status(200).json(result);
    } else {
      return res.status(401).json(result);
    }
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// 🏢 Get all users in a tenant
export const getUsersInTenant = async (req: Request, res: Response) => {
  try {
    const { tenantId } = req.params;
    const result = await getAllUsers(tenantId);
    return res.status(result.success ? 200 : 404).json(result);
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// 🧑 Get single user by ID in a tenant
export const getUserById = async (req: Request, res: Response) => {
  try {
    const { tenantId, userId } = req.params;
    const result = await getUsers(tenantId, parseInt(userId));
    return res.status(result.success ? 200 : 404).json(result);
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ✏️ Update user
export const updateUserById = async (req: Request, res: Response) => {
  try {
    const { tenantId, userId } = req.params;
    const result = await updateUser(tenantId, parseInt(userId), req.body);
    return res.status(result.success ? 200 : 404).json(result);
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ❌ Delete user
export const deleteUserById = async (req: Request, res: Response) => {
  try {
    const { tenantId, userId } = req.params;
    const result = await deleteUser(tenantId, parseInt(userId));
    return res.status(result.success ? 200 : 404).json(result);
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const getAllTenantUsers = async (_req: Request, res: Response) => {
  try {
    const { users, skippedTenants } = await getAllTenantUsersService();
    return res.status(200).json({
      success: true,
      users,
      skippedTenants, // Optional: remove if not needed in response
    });
  } catch (error: any) {
    console.error("❌ Error fetching all tenant users:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch all tenant users",
    });
  }
};
