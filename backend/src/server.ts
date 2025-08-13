  import express from 'express';
  import cors from 'cors';
  import dotenv from 'dotenv';
  import path from 'path';

  dotenv.config({ path: path.resolve(__dirname, '../.env') });

  const app = express();
  const PORT = process.env.PORT || 3001;

  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // ✅ Route Imports
  import companyRoutes from './routes/company.routes';
  import superAdminRoutes from './routes/superadmin.routes';
  import userRoutes from './routes/user.routes';
  import categoryRoutes from './routes/category.routes';
  import unitRoutes from './routes/unit.routes';
  import taxRoutes from './routes/tax.routes';
  import productRoutes from './routes/product.routes';
  import salesRoutes from './routes/sales.routes';
  import { createCompany,getCompanies,getCompanyById,deleteCompanyById, patchCompanyById, } from './controllers/company.controller';
  import { loginCompany, registerCompany } from './controllers/companyLogin.controller';
  import { deleteUserById, getAllTenantUsers, getUserById, getUsersInTenant, login, register, updateUserById } from './controllers/user.controller';
import { createCategory, deleteCategory, getAllCategories, getCategoryById, updateCategory } from './controllers/category.controller';
  // import { getAllTenantUsersService, getAllUsers, getUsers } from './services/user.service';



  // ✅ Health check
  app.get('/', (_req, res) => {
    res.send('✅ Multi-tenant backend is running...');
  });

  // ✅ Mount Routes
  app.use('/api/companies', companyRoutes);
  companyRoutes.post('/',createCompany)
  companyRoutes.get('/',getCompanies)
  companyRoutes.get('/:id', getCompanyById)
  companyRoutes.delete('/:id', deleteCompanyById)
  companyRoutes.patch('/:id', patchCompanyById);
  console.log('✅ companyRoutes mounted at /api/companies');


  // Users login
  app.use('/api/user',userRoutes)
  app.use('/register',register)
  app.use('/login',login)
  userRoutes.get("/tenants/:tenantId/users", getUsersInTenant);
  userRoutes.get("/tenants/:tenantId/users/:userId", getUserById);
  userRoutes.get('/:tenantId/users', getUsersInTenant);
  userRoutes.put('/:tenantId/users/:userId', updateUserById);
  userRoutes.delete('/:tenantId/users/:userId', deleteUserById)
  userRoutes.get('/all-tenants/users', getAllTenantUsers)


  // ✅ Mount Routes categories
  app.use('/api/categories',categoryRoutes)
  console.log('✅ categoryRoutes mounted at /api/category');
  categoryRoutes.post("/", createCategory)
  categoryRoutes.get('/:tenantId', getAllCategories)
  categoryRoutes.get('/:tenantId/:categoryId', getCategoryById);
  categoryRoutes.put('/:tenantId/:categoryId', updateCategory);
  categoryRoutes.delete('/:tenantId/:categoryId', deleteCategory);



  app.use('/api/superadmin', superAdminRoutes);
  app.use('/api/units', unitRoutes);
  app.use('/api/taxes', taxRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/sales', salesRoutes);
  app.post('/api/companies/register', registerCompany);
  app.post('/api/companies/login', loginCompany);
  // app.use('authenticate');

  // ❌ 404 fallback
  app.use((req, res) => {
    res.status(404).json({ error: `Route ${
      req.originalUrl} not found` });
  });

  app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
  });