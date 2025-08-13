import { Request, Response } from 'express';
import prisma from '../db/client';
import bcrypt from 'bcryptjs';
import { generateGlobalCompanyTenantId } from '../utils/tenant';
import {
  getAllCompanies,
  getCompanyById as getCompanyByIdService,
  patchCompanyById as updateCompanyInService,
  deleteCompanyById as deleteCompanyInService,
} from '../services/company.service';

export const createCompany = async (req: Request, res: Response) => {
  try {
    const { name, adminEmail, adminPassword } = req.body;
    if (!name || !adminEmail || !adminPassword)
      return res.status(400).json({ error: 'Missing required fields' });

    // Get existing tenantIds from DB
    const existing = await prisma.company.findMany({
      where: { tenantId: { startsWith: 'company_' } },
      select: { tenantId: true },
    });

    // Generate tenantId in format company_0001, company_0002, ...
    const tenantId = generateGlobalCompanyTenantId(existing.map(c => c.tenantId));

    const baseDbUrl = process.env.DATABASE_URL?.split('?')[0];
    if (!baseDbUrl) return res.status(500).json({ error: 'DATABASE_URL not configured properly' });
    const dbUrl = `${baseDbUrl}?schema=${tenantId}`;

    // Create tenant schema
    await prisma.$executeRawUnsafe(`CREATE SCHEMA IF NOT EXISTS "${tenantId}"`);

    // Clone required tables from public schema
    const tables = ['User', 'Category', 'Unit', 'Tax', 'Product', 'Customer', 'Sales'];
    for (const table of tables) {
      await prisma.$executeRawUnsafe(
        `CREATE TABLE IF NOT EXISTS "${tenantId}"."${table}" (LIKE "public"."${table}" INCLUDING ALL)`
      );
    }

    // Hash password and create company record
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    const newCompany = await prisma.company.create({
      data: { name, adminEmail, adminPassword: hashedPassword, tenantId, dbUrl, status: true },
    });

    res.status(201).json({ message: 'Company created successfully', company: newCompany });
  } catch (error) {
    console.error('Error creating company:', error);
    res.status(500).json({ error: 'Internal server error while creating company' });
  }
};

// Other controllers...

export const getCompanies = async (_: Request, res: Response) => {
  try {
    const companies = await getAllCompanies();
    res.json(companies);
  } catch (error) {
    console.error('Error getting companies:', error);
    res.status(500).json({ error: 'Failed to fetch companies' });
  }
};

export const getCompanyById = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const company = await getCompanyByIdService(id);
    if (!company) return res.status(404).json({ error: 'Company not found' });
    res.json(company);
  } catch (error) {
    console.error('Error fetching company:', error);
    res.status(500).json({ error: 'Failed to fetch company' });
  }
};

export const patchCompanyById = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const updated = await updateCompanyInService(id, req.body);
    if (!updated) return res.status(404).json({ error: 'Company not found' });
    res.json({ message: 'Company updated', company: updated });
  } catch (error) {
    console.error('Error updating company:', error);
    res.status(500).json({ error: 'Failed to update company' });
  }
};

export const deleteCompanyById = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const deleted = await deleteCompanyInService(id);
    if (!deleted) return res.status(404).json({ error: 'Company not found' });
    res.json({ message: 'Company deleted', company: deleted });
  } catch (error) {
    console.error('Error deleting company:', error);
    res.status(500).json({ error: 'Failed to delete company' });
  }
};
