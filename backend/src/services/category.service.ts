import { Pool } from 'pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const COMPANY_TABLE = 'Companies';
const COMPANY_SCHEMA = 'public';

// Optional: Validate tenantId format to prevent SQL injection
const validateTenantId = (tenantId: string) => {
  if (!/^[a-zA-Z0-9_]+$/.test(tenantId)) {
    throw new Error('Invalid tenantId format');
  }
};

export const ensureTenantCategoryTable = async (client: any, tenantId: string) => {
  validateTenantId(tenantId);

  await client.query(`CREATE SCHEMA IF NOT EXISTS "${tenantId}"`);
  await client.query(`
    CREATE TABLE IF NOT EXISTS "${tenantId}"."Category" (
      id SERIAL PRIMARY KEY,
      category VARCHAR(255),
      "companyId" INT NOT NULL
    );
  `);
};

export const createCategory = async (data: { category: string; companyId: number }) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const companyRes = await client.query(
      `SELECT "tenantId" FROM "${COMPANY_SCHEMA}"."${COMPANY_TABLE}" WHERE id = $1`,
      [data.companyId]
    );
    if (companyRes.rowCount === 0) throw new Error('Company not found');

    const tenantId = companyRes.rows[0].tenantId;
    validateTenantId(tenantId);
    await ensureTenantCategoryTable(client, tenantId);

    const insertRes = await client.query(
      `INSERT INTO "${tenantId}"."Category" (category, "companyId") VALUES ($1, $2) RETURNING *`,
      [data.category, data.companyId]
    );

    await client.query('COMMIT');
    return { success: true, data: insertRes.rows[0] };
  } catch (err: any) {
    await client.query('ROLLBACK');
    return { success: false, message: err.message };
  } finally {
    client.release();
  }
};

export const getAllCategories = async (tenantId: string) => {
  const client = await pool.connect();
  try {
    validateTenantId(tenantId);
    await ensureTenantCategoryTable(client, tenantId);

    const res = await client.query(
      `SELECT id, category, "companyId" FROM "${tenantId}"."Category"`
    );
    return { success: true, data: res.rows };
  } catch (err: any) {
    return { success: false, message: err.message };
  } finally {
    client.release();
  }
};

export const getCategoryById = async (tenantId: string, id: number) => {
  const client = await pool.connect();
  try {
    validateTenantId(tenantId);

    const res = await client.query(
      `SELECT id, category, "companyId" FROM "${tenantId}"."Category" WHERE id = $1`,
      [id]
    );
    if (res.rowCount === 0) return { success: false, message: 'Category not found' };
    return { success: true, data: res.rows[0] };
  } catch (err: any) {
    return { success: false, message: err.message };
  } finally {
    client.release();
  }
};

export const updateCategory = async (
  tenantId: string,
  id: number,
  updates: Partial<{ category: string }>
) => {
  const client = await pool.connect();
  try {
    validateTenantId(tenantId);

    const fields = [];
    const values = [];
    let i = 1;

    for (const [key, value] of Object.entries(updates)) {
      fields.push(`"${key}" = $${i++}`);
      values.push(value);
    }

    values.push(id);

    const query = `UPDATE "${tenantId}"."Category" SET ${fields.join(', ')} WHERE id = $${i} RETURNING *`;
    const res = await client.query(query, values);

    if (res.rowCount === 0) return { success: false, message: 'Category not found or not updated' };
    return { success: true, data: res.rows[0] };
  } catch (err: any) {
    return { success: false, message: err.message };
  } finally {
    client.release();
  }
};

export const deleteCategory = async (tenantId: string, id: number) => {
  const client = await pool.connect();
  try {
    validateTenantId(tenantId);

    const res = await client.query(
      `DELETE FROM "${tenantId}"."Category" WHERE id = $1 RETURNING id`,
      [id]
    );
    if (res.rowCount === 0) return { success: false, message: 'Category not found or already deleted' };
    return { success: true, data: { id: res.rows[0].id } };
  } catch (err: any) {
    return { success: false, message: err.message };
  } finally {
    client.release();
  }
};