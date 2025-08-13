import express from 'express';
import {
  createCompany,
  getCompanies,
  getCompanyById,
  patchCompanyById,
  deleteCompanyById,
} from '../controllers/company.controller';

import { loginCompany, registerCompany } from '../controllers/companyLogin.controller';

const router = express.Router();

// Company CRUD routes
router.post('/companies', createCompany);
router.get('/companies', getCompanies);
router.get('/companies/:id', getCompanyById);
router.patch('/companies/:id', patchCompanyById);
router.delete('/companies/:id', deleteCompanyById);

// Auth routes
router.post('/login', loginCompany);
router.post('/register', registerCompany);

export default router;
