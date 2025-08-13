import express from 'express';
import {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} from '../controllers/category.controller';

const router = express.Router();

// Create (no tenant param because we determine tenant from companyId in payload)
router.post('/', createCategory);

// Read all categories for a tenant
router.get('/:tenantId', getAllCategories);

// Read one
router.get('/:tenantId/:categoryId', getCategoryById);

// Update
router.put('/:tenantId/:categoryId', updateCategory);

// Delete
router.delete('/:tenantId/:categoryId', deleteCategory);

export default router;
