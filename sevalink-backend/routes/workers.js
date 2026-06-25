import express from 'express'
import { query } from '../db.js'

const router = express.Router()

router.get('/', async (req, res, next) => {
  try {
    const result = await query(
      `SELECT u.user_id, u.full_name, u.email, u.status, p.rating, p.jobs_completed,
              p.verification_status, c.name AS category
       FROM users u
       LEFT JOIN worker_profiles p ON u.user_id = p.user_id
       LEFT JOIN categories c ON p.category_id = c.category_id
       WHERE u.role = 'worker'
       ORDER BY u.created_at DESC`
    )
    res.json({ workers: result.rows })
  } catch (error) {
    next(error)
  }
})

router.get('/:id', async (req, res, next) => {
  try {
    const result = await query(
      `SELECT u.user_id, u.full_name, u.email, u.status, p.rating, p.jobs_completed,
              p.verification_status, p.bio, p.joined_at, c.name AS category
       FROM users u
       LEFT JOIN worker_profiles p ON u.user_id = p.user_id
       LEFT JOIN categories c ON p.category_id = c.category_id
       WHERE u.user_id = $1`,
      [req.params.id]
    )
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Worker not found' })
    }
    res.json({ worker: result.rows[0] })
  } catch (error) {
    next(error)
  }
})

router.patch('/:id/verify', async (req, res, next) => {
  try {
    const { id } = req.params
    const { verificationStatus } = req.body
    if (!['pending', 'verified', 'rejected'].includes(verificationStatus)) {
      return res.status(400).json({ error: 'Invalid verification status' })
    }
    const result = await query(
      `UPDATE worker_profiles SET verification_status = $1
       WHERE user_id = $2
       RETURNING worker_profile_id, user_id, verification_status`,
      [verificationStatus, id]
    )
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Worker profile not found' })
    }
    await query(`UPDATE users SET status = $1 WHERE user_id = $2`, [verificationStatus, id])
    res.json({ workerProfile: result.rows[0] })
  } catch (error) {
    next(error)
  }
})

export default router
