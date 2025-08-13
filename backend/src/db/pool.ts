import { Pool } from 'pg';

// Make sure process.env.DATABASE_URL is set in your environment
export const pool = new Pool({ connectionString: process.env.DATABASE_URL });