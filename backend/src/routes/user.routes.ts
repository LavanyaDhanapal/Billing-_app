import express from 'express';
import {
  register,
  login,
  getAllTenantUsers,
  deleteUserById,
  updateUserById,
  getUserById,
  getUsersInTenant
} from '../controllers/user.controller';
import { getAllUsers } from '../services/user.service';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/:tenantId/users', getAllUsers);
router.get('/:tenantId/users/:userId', getUserById);
router.get('/users/all-tenants', getAllTenantUsers);
router.get('/:tenantId/users', getUsersInTenant); // ✅ Use controller, not service
router.put('/:tenantId/users/:userId', updateUserById);
router.delete('/:tenantId/users/:userId', deleteUserById);

export default router;