import bcrypt from 'bcrypt'
import { query } from './db.js'
import dotenv from 'dotenv'

dotenv.config()

async function seedAdmin() {
  try {
    console.log('Seeding admin user...')

    const email = 'admin@sevalink.com'
    const password = 'Admin@12345'
    const fullName = 'SevaLink Administrator'

    const passwordHash = await bcrypt.hash(password, 10)

    const result = await query(
      `INSERT INTO users (full_name, email, password_hash, role, status)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING user_id, full_name, email, role, status`,
      [fullName, email, passwordHash, 'admin', 'active']
    )

    console.log('✅ Admin user created successfully!')
    console.log('User ID:', result.rows[0].user_id)
    console.log('Email:', result.rows[0].email)
    console.log('Name:', result.rows[0].full_name)
    console.log('Role:', result.rows[0].role)
    console.log('Status:', result.rows[0].status)
    console.log('\n📋 Login Credentials:')
    console.log('Email:', email)
    console.log('Password:', password)

    process.exit(0)
  } catch (error) {
    if (error.code === '23505') {
      console.log('⚠️ Admin user already exists')
    } else {
      console.error('❌ Error seeding admin:', error.message)
    }
    process.exit(1)
  }
}

seedAdmin()
