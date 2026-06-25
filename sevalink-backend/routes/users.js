import express from 'express'
import { query } from '../db.js'

const router = express.Router()

router.get('/', async (req, res, next) => {
  try {
    const result = await query(
      `SELECT user_id, full_name, email, role, status, phone, created_at, updated_at
       FROM users ORDER BY created_at DESC`
    )
    res.json({ users: result.rows })
  } catch (error) {
    next(error)
  }
})

router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params
    const result = await query(
      `SELECT user_id, full_name, email, role, status, phone, created_at, updated_at
       FROM users WHERE user_id = $1`,
      [id]
    )
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'User not found' })
    }
    res.json({ user: result.rows[0] })
  } catch (error) {
    next(error)
  }
})

router.patch('/:id', async (req, res, next) => {
  try {
    const { id } = req.params
    const { fullName, role, status, phone } = req.body
    const result = await query(
      `UPDATE users SET
        full_name = COALESCE($1, full_name),
        role = COALESCE($2, role),
        status = COALESCE($3, status),
        phone = COALESCE($4, phone),
        updated_at = NOW()
       WHERE user_id = $5
       RETURNING user_id, full_name, email, role, status, phone, created_at, updated_at`,
      [fullName, role, status, phone, id]
    )
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'User not found' })
    }
    res.json({ user: result.rows[0] })
  } catch (error) {
    next(error)
  }
})

router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params
    const result = await query('DELETE FROM users WHERE user_id = $1 RETURNING user_id', [id])
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'User not found' })
    }
    res.json({ deleted: true })
  } catch (error) {
    next(error)
  }
})

export default router
