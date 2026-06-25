import express from 'express'
import { query } from '../db.js'

const router = express.Router()

router.get('/', async (req, res, next) => {
  try {
    const result = await query('SELECT category_id, name, description FROM categories ORDER BY name')
    res.json({ categories: result.rows })
  } catch (error) {
    next(error)
  }
})

export default router
