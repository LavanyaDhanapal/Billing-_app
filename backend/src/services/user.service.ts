import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { Pool } from 'pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const SALT_ROUNDS = 10;
const JWT_SECRET = process.env.JWT_SECRET || 'secret';

const COMPANY_SCHEMA = 'public';
const COMPANY_TABLE = 'Companies';

export const ensureTenantSchema = async (client: any, tenantId: string) => {
  await client.query(`CREATE SCHEMA IF NOT EXISTS "${tenantId}"`);
  await client.query(`
    CREATE TABLE IF NOT EXISTS "${tenantId}"."User" (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255),
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(50),
      "companyId" INT NOT NULL,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
};

export const registerUser = async (data: {
  name: string;
  email: string;
  password: string;
  role: string;
  companyId: number;
  createdAt: string;
}) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const companyRes = await client.query(
      `SELECT "tenantId" FROM "${COMPANY_SCHEMA}"."${COMPANY_TABLE}" WHERE id = $1`,
      [data.companyId]
    );
    if (companyRes.rowCount === 0) {
      throw new Error(`Company with ID ${data.companyId} not found`);
    }

    const tenantId = companyRes.rows[0].tenantId;
    const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);

    const publicInsertRes = await client.query(
      `INSERT INTO "public"."User" (name, email, password, role, "companyId")
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [data.name, data.email, hashedPassword, data.role, data.companyId]
    );

    await ensureTenantSchema(client, tenantId);

    const tenantInsertRes = await client.query(
      `INSERT INTO "${tenantId}"."User" (name, email, password, role, "companyId")
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [data.name, data.email, hashedPassword, data.role, data.companyId]
    );

    const token = jwt.sign(
      {
        userId: tenantInsertRes.rows[0].id,
        email: data.email,
        role: data.role,
        tenantId,
      },
      JWT_SECRET,
      { expiresIn: '1h' }
    );

    await client.query('COMMIT');
    return { success: true, token, userId: tenantInsertRes.rows[0].id };
  } catch (err: any) {
    await client.query('ROLLBACK');
    return { success: false, message: err.message || 'User registration failed' };
  } finally {
    client.release();
  }
};

export const loginUser = async (email: string, password: string) => {
  const client = await pool.connect();
  try {
    const publicUserRes = await client.query(
      `SELECT id, email, password, role, "companyId" FROM "public"."User" WHERE email = $1`,
      [email]
    );
    if (publicUserRes.rowCount === 0) throw new Error('User not found');

    const publicUser = publicUserRes.rows[0];

    const companyRes = await client.query(
      `SELECT "tenantId" FROM "${COMPANY_SCHEMA}"."${COMPANY_TABLE}" WHERE id = $1`,
      [publicUser.companyId]
    );
    if (companyRes.rowCount === 0) throw new Error('Company not found for this user');

    const tenantId = companyRes.rows[0].tenantId;

    const tenantUserRes = await client.query(
      `SELECT * FROM "${tenantId}"."User" WHERE email = $1`,
      [email]
    );
    if (tenantUserRes.rowCount === 0) throw new Error('User not found in tenant schema');

    const user = tenantUserRes.rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) throw new Error('Invalid credentials');

    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
        tenantId,
      },
      JWT_SECRET,
      { expiresIn: '1h' }
    );

    return { success: true, token, userId: user.id };
  } catch (err: any) {
    return { success: false, message: err.message || 'Login failed' };
  } finally {
    client.release();
  }
};

export const getAllUsers = async (tenantId: string) => {
  const client = await pool.connect();
  try {
    const res = await client.query(
      `SELECT id, name, email, role, "companyId" FROM "${tenantId}"."User"`
    );
    return { success: true, users: res.rows };
  } catch (err: any) {
    return { success: false, message: err.message };
  } finally {
    client.release();
  }
};

export const getUsers = async (tenantId: string, userId: number) => {
  const client = await pool.connect();
  try {
    const res = await client.query(
      `SELECT id, name, email, role, "companyId" FROM "${tenantId}"."User" WHERE id = $1`,
      [userId]
    );
    if (res.rowCount === 0) throw new Error('User not found');
    return { success: true, user: res.rows[0] };
  } catch (err: any) {
    return { success: false, message: err.message };
  } finally {
    client.release();
  }
};

export const updateUser = async (
  tenantId: string,
  userId: number,
  updates: Partial<{ name: string; role: string }>
) => {
  const client = await pool.connect();
  try {
    const fields = [];
    const values = [];
    let i = 1;

    for (const [key, value] of Object.entries(updates)) {
      fields.push(`"${key}" = $${i++}`);
      values.push(value);
    }

    values.push(userId);

    const query = `UPDATE "${tenantId}"."User" SET ${fields.join(', ')} WHERE id = $${i} RETURNING id`;
    const res = await client.query(query, values);

    if (res.rowCount === 0) throw new Error('User not found or not updated');
    return { success: true, userId: res.rows[0].id };
  } catch (err: any) {
    return { success: false, message: err.message };
  } finally {
    client.release();
  }
};

export const deleteUser = async (tenantId: string, userId: number) => {
  const client = await pool.connect();
  try {
    const res = await client.query(
      `DELETE FROM "${tenantId}"."User" WHERE id = $1 RETURNING id`,
      [userId]
    );
    if (res.rowCount === 0) throw new Error('User not found or already deleted');
    return { success: true, userId: res.rows[0].id };
  } catch (err: any) {
    return { success: false, message: err.message };
  } finally {
    client.release();
  }
};



interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  companyId: number;
  createdAt?: string;
  tenantId: string;
}

export const getAllTenantUsersService = async (): Promise<{
  users: User[];
  skippedTenants: string[];
}> => {
  try {
    const tenantsRes = await pool.query(
      `SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'company_%'`
    );
    const tenants = tenantsRes.rows.map((r: { schema_name: string }) => r.schema_name);
    console.log(`🔎 Discovered ${tenants.length} tenant schemas`);

    const skippedTenants: string[] = [];

    const tenantUserPromises = tenants.map(async (tenant) => {
      try {
        console.log(`🔍 Checking columns for tenant: ${tenant}`);
        const columnCheckRes = await pool.query(
          `SELECT column_name FROM information_schema.columns WHERE table_schema = $1 AND table_name = 'User'`,
          [tenant]
        );
        const columns = columnCheckRes.rows.map((r: { column_name: string }) => r.column_name);

        const createdAtCandidates = ["created_at", "createdat", "createdAt", "created"];
        const createdAtColumn = createdAtCandidates.find((c) => columns.includes(c));

        const selectFields = [
          'id',
          'name',
          'email',
          'role',
          '"companyId"',
          createdAtColumn ? `"${createdAtColumn}" AS createdAt` : null,
        ].filter(Boolean).join(', ');

        const usersRes = await pool.query(
          `SELECT ${selectFields} FROM "${tenant}"."User"`
        );

        return usersRes.rows.map((u: any) => ({
          ...u,
          tenantId: tenant,
        }));
      } catch (innerErr) {
        console.warn(`❌ Skipping tenant ${tenant}: ${innerErr instanceof Error ? innerErr.message : "Unknown error"}`);
        skippedTenants.push(tenant);
        return [];
      }
    });

    const usersPerTenant = await Promise.all(tenantUserPromises);
    const allUsers = usersPerTenant.flat();

    return { users: allUsers, skippedTenants };
  } catch (err) {
    console.error("🔥 getAllTenantUsersService error:", err);
    throw err;
  }
};