import express from 'express'
import { query } from '../db.js'

const router = express.Router()

router.get('/', async (req, res, next) => {
  try {
    const result = await query(
      `SELECT ch.chat_id, ch.job_id, ch.status, ch.risk_level, ch.created_at,
              client.full_name AS client_name,
              worker.full_name AS worker_name,
              j.title AS job_title
       FROM chats ch
       JOIN users client ON ch.client_id = client.user_id
       JOIN users worker ON ch.worker_id = worker.user_id
       LEFT JOIN jobs j ON ch.job_id = j.job_id
       ORDER BY ch.created_at DESC`
    )
    res.json({ chats: result.rows })
  } catch (error) {
    next(error)
  }
})

router.get('/:id/messages', async (req, res, next) => {
  try {
    const result = await query(
      `SELECT m.message_id, m.sender_id, u.full_name AS sender_name, m.content, m.sent_at, m.is_flagged
       FROM messages m
       JOIN users u ON m.sender_id = u.user_id
       WHERE m.chat_id = $1
       ORDER BY m.sent_at ASC`,
      [req.params.id]
    )
    res.json({ messages: result.rows })
  } catch (error) {
    next(error)
  }
})

router.post('/:id/messages', async (req, res, next) => {
  try {
    const { senderId, content, isFlagged } = req.body
    const { id } = req.params
    const result = await query(
      `INSERT INTO messages (chat_id, sender_id, content, is_flagged)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [id, senderId, content, isFlagged ?? false]
    )
    res.status(201).json({ message: result.rows[0] })
  } catch (error) {
    next(error)
  }
})

export default router
