import express from 'express'
import { query } from '../db.js'

const router = express.Router()

router.get('/', async (req, res, next) => {
  try {
    const result = await query(
      `SELECT c.complaint_id, c.issue_type, c.priority, c.status, c.description, c.created_at,
              reporter.full_name AS reporter_name,
              target.full_name AS target_name,
              j.title AS job_title
       FROM complaints c
       LEFT JOIN users reporter ON c.reporter_id = reporter.user_id
       LEFT JOIN users target ON c.target_user_id = target.user_id
       LEFT JOIN jobs j ON c.job_id = j.job_id
       ORDER BY c.created_at DESC`
    )
    res.json({ complaints: result.rows })
  } catch (error) {
    next(error)
  }
})

router.patch('/:id', async (req, res, next) => {
  try {
    const { status, resolutionNotes } = req.body
    const result = await query(
      `UPDATE complaints SET
        status = COALESCE($1, status),
        resolution_notes = COALESCE($2, resolution_notes),
        resolved_at = CASE WHEN $1 = 'resolved' THEN NOW() ELSE resolved_at END
       WHERE complaint_id = $3
       RETURNING *`,
      [status, resolutionNotes, req.params.id]
    )
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Complaint not found' })
    }
    res.json({ complaint: result.rows[0] })
  } catch (error) {
    next(error)
  }
})

export default router
