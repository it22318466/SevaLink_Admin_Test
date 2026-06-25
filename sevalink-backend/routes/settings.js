import express from 'express'
import { query } from '../db.js'

const router = express.Router()

router.get('/', async (req, res, next) => {
  try {
    const result = await query('SELECT setting_key, setting_value FROM admin_settings ORDER BY setting_key')
    res.json({ settings: result.rows })
  } catch (error) {
    next(error)
  }
})

router.patch('/:key', async (req, res, next) => {
  try {
    const { key } = req.params
    const { settingValue } = req.body
    const result = await query(
      `INSERT INTO admin_settings (setting_key, setting_value, updated_at)
       VALUES ($1, $2, NOW())
       ON CONFLICT (setting_key)
       DO UPDATE SET setting_value = EXCLUDED.setting_value, updated_at = NOW()
       RETURNING setting_key, setting_value`,
      [key, settingValue]
    )
    res.json({ setting: result.rows[0] })
  } catch (error) {
    next(error)
  }
})

export default router
