import { Request, Response } from 'express';
import * as CategorySvc from '../services/category.service';

export const createCategory = async (req: Request, res: Response) => {
  try {
    const payload = req.body as { category: string; companyId: number };
    const result = await CategorySvc.createCategory(payload);

    if (!result.success) {
      return res.status(400).json({ success: false, message: result.message });
    }

    return res.status(201).json({ success: true, data: result.data });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const getAllCategories = async (req: Request, res: Response) => {
  try {
    const { tenantId } = req.params;
    const result = await CategorySvc.getAllCategories(tenantId);

    if (!result.success) {
      return res.status(400).json({ success: false, message: result.message });
    }

    return res.status(200).json({ success: true, data: result.data });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const getCategoryById = async (req: Request, res: Response) => {
  try {
    const { tenantId, categoryId } = req.params;
    const result = await CategorySvc.getCategoryById(tenantId, +categoryId);

    if (!result.success) {
      return res.status(404).json({ success: false, message: result.message });
    }

    return res.status(200).json({ success: true, data: result.data });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const updateCategory = async (req: Request, res: Response) => {
  try {
    const { tenantId, categoryId } = req.params;
    const updates = req.body as Partial<{ category: string }>;
    const result = await CategorySvc.updateCategory(tenantId, +categoryId, updates);

    if (!result.success) {
      return res.status(400).json({ success: false, message: result.message });
    }

    return res.status(200).json({ success: true, data: result.data });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const { tenantId, categoryId } = req.params;
    const result = await CategorySvc.deleteCategory(tenantId, +categoryId);

    if (!result.success) {
      return res.status(404).json({ success: false, message: result.message });
    }

    return res.status(200).json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
