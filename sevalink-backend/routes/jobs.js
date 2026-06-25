import express from 'express'
import { query } from '../db.js'

const router = express.Router()

router.get('/', async (req, res, next) => {
  try {
    const result = await query(
      `SELECT j.job_id, j.title, j.description, j.status, j.payment_status,
              j.price, j.scheduled_for, j.created_at,
              client.full_name AS client_name,
              worker.full_name AS worker_name,
              c.name AS category
       FROM jobs j
       LEFT JOIN users client ON j.client_id = client.user_id
       LEFT JOIN users worker ON j.worker_id = worker.user_id
       LEFT JOIN categories c ON j.category_id = c.category_id
       ORDER BY j.created_at DESC`
    )
    res.json({ jobs: result.rows })
  } catch (error) {
    next(error)
  }
})

router.post('/', async (req, res, next) => {
  try {
    const { title, description, clientId, workerId, categoryId, price, scheduledFor } = req.body
    const result = await query(
      `INSERT INTO jobs (title, description, client_id, worker_id, category_id, price, scheduled_for)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [title, description, clientId, workerId, categoryId, price, scheduledFor]
    )
    res.status(201).json({ job: result.rows[0] })
  } catch (error) {
    next(error)
  }
})

router.patch('/:id', async (req, res, next) => {
  try {
    const { id } = req.params
    const { title, description, status, paymentStatus, price, scheduledFor, workerId } = req.body
    const result = await query(
      `UPDATE jobs SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        status = COALESCE($3, status),
        payment_status = COALESCE($4, payment_status),
        price = COALESCE($5, price),
        scheduled_for = COALESCE($6, scheduled_for),
        worker_id = COALESCE($7, worker_id),
        updated_at = NOW()
       WHERE job_id = $8
       RETURNING *`,
      [title, description, status, paymentStatus, price, scheduledFor, workerId, id]
    )
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Job not found' })
    }
    res.json({ job: result.rows[0] })
  } catch (error) {
    next(error)
  }
})

export default router
