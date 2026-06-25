import express from 'express'
import bcrypt from 'bcrypt'
import { query } from '../db.js'

const router = express.Router()

router.post('/login', async (req, res, next) => {
  try {
    console.log('[auth] POST /login body:', req.body)
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' })
    }

    const result = await query(
      'SELECT user_id, full_name, email, password_hash, role, status FROM users WHERE email = $1',
      [email]
    )

    if (result.rowCount === 0) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    const user = result.rows[0]
    const passwordMatch = await bcrypt.compare(password, user.password_hash)
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    if (user.status === 'blocked') {
      return res.status(403).json({ error: 'Account is blocked' })
    }

    const sanitizedUser = {
      userId: user.user_id,
      fullName: user.full_name,
      email: user.email,
      role: user.role,
      status: user.status,
    }

    res.json({ user: sanitizedUser })
  } catch (error) {
    console.error('[auth] login error:', error)
    // Return error message in development for easier debugging
    res.status(500).json({ error: error.message || 'Internal server error' })
  }
})

router.post('/register', async (req, res, next) => {
  try {
    console.log('[auth] POST /register body:', req.body)
    const { fullName, email, password, role } = req.body
    if (!fullName || !email || !password || !role) {
      return res.status(400).json({ error: 'fullName, email, password and role are required' })
    }

    if (!['client', 'worker'].includes(role)) {
      return res.status(400).json({ error: 'Role must be client or worker' })
    }

    const passwordHash = await bcrypt.hash(password, 10)
    const userStatus = role === 'worker' ? 'pending' : 'active'

    const createUser = await query(
      'INSERT INTO users (full_name, email, password_hash, role, status) VALUES ($1, $2, $3, $4, $5) RETURNING user_id, full_name, email, role, status',
      [fullName, email, passwordHash, role, userStatus]
    )

    const user = createUser.rows[0]

    if (role === 'worker') {
      await query(
        'INSERT INTO worker_profiles (user_id, verification_status) VALUES ($1, $2)',
        [user.user_id, 'pending']
      )
    }

    res.status(201).json({ user })
  } catch (error) {
    console.error('[auth] register error:', error)
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Email already exists' })
    }
    res.status(500).json({ error: error.message || 'Internal server error' })
  }
})

export default router
