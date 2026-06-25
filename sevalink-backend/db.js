import pkg from 'pg'
import dotenv from 'dotenv'

dotenv.config()

const { Pool } = pkg

export const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ??
    'postgres://sevalink_user:StrongPassword123!@localhost:5432/sevalink',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
})

export const query = (text, params) => pool.query(text, params)
