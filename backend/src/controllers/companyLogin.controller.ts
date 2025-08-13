import { Request, Response } from 'express';
import prisma from '../db/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { generateGlobalCompanyTenantId } from '../utils/tenant';

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key';

export const registerCompany = async (req: Request, res: Response) => {
  try {
    const { name, adminEmail, adminPassword } = req.body;

    if (!name || !adminEmail || !adminPassword) {
      return res.status(400).json({ error: 'name, adminEmail, and adminPassword are required' });
    }

    // Check if email already exists
    const existingCompany = await prisma.company.findUnique({
      where: { adminEmail },
    });

    if (existingCompany) {
      return res.status(409).json({ error: 'Company with this email already exists' });
    }

    // Generate tenantId
    const existingTenantIds = (await prisma.company.findMany({
      where: { tenantId: { startsWith: 'company_' } },
      select: { tenantId: true },
    })).map(c => c.tenantId);

    const tenantId = generateGlobalCompanyTenantId(existingTenantIds);

    const baseDbUrl = process.env.DATABASE_URL?.split('?')[0];
    if (!baseDbUrl) {
      return res.status(500).json({ error: 'DATABASE_URL not configured properly' });
    }
    const dbUrl = `${baseDbUrl}?schema=${tenantId}`;

    // Create tenant schema and clone tables
    await prisma.$executeRawUnsafe(`CREATE SCHEMA IF NOT EXISTS "${tenantId}"`);
    const tables = ['User', 'Category', 'Unit', 'Tax', 'Product', 'Customer', 'Sales'];
    for (const table of tables) {
      await prisma.$executeRawUnsafe(
        `CREATE TABLE IF NOT EXISTS "${tenantId}"."${table}" (LIKE "public"."${table}" INCLUDING ALL)`
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    // Create company record
    const newCompany = await prisma.company.create({
      data: {
        name,
        adminEmail,
        adminPassword: hashedPassword,
        tenantId,
        dbUrl,
        status: true,
      },
    });

    return res.status(201).json({ message: 'Company registered successfully', company: newCompany });
  } catch (error) {
    console.error('Register company error:', error);
    return res.status(500).json({ error: 'Internal server error during registration' });
  }
};

export const loginCompany = async (req: Request, res: Response) => {
  try {
    const { tenantId, adminEmail, adminPassword } = req.body;

    if (!tenantId || !adminEmail || !adminPassword) {
      return res.status(400).json({ error: 'tenantId, adminEmail, and adminPassword are required' });
    }

    const company = await prisma.company.findFirst({
      where: { tenantId, adminEmail },
    });

    if (!company) {
      return res.status(404).json({ error: 'Company not found' });
    }

    const valid = await bcrypt.compare(adminPassword, company.adminPassword);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      {
        companyId: company.id,
        tenantId: company.tenantId,
        email: company.adminEmail,
      },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    return res.json({ token, company });
  } catch (error) {
    console.error('Login company error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
