import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import authRoutes from './routes/auth.js'
import usersRoutes from './routes/users.js'
import workersRoutes from './routes/workers.js'
import jobsRoutes from './routes/jobs.js'
import chatsRoutes from './routes/chats.js'
import complaintsRoutes from './routes/complaints.js'
import categoriesRoutes from './routes/categories.js'
import settingsRoutes from './routes/settings.js'
import { query } from './db.js'

dotenv.config()

const app = express()
const port = process.env.PORT ?? 4000

// Allow CORS from the frontend dev server and handle preflight requests
const clientOrigin = process.env.CLIENT_ORIGIN ?? 'http://localhost:5173'
app.use(cors({ origin: clientOrigin, credentials: true }))
app.options('*', cors({ origin: clientOrigin }))

// Add permissive headers for development to avoid preflight/CSP issues
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', clientOrigin)
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization')
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS')
  next()
})

app.use(express.json())

app.get('/api/status', (req, res) => {
  res.json({ status: 'ok', app: 'sevalink-backend' })
})

// Health check that verifies DB connectivity
app.get('/api/health', async (req, res) => {
  try {
    const result = await query('SELECT NOW()')
    res.json({ db: 'ok', now: result.rows[0] })
  } catch (err) {
    console.error('[health] DB error:', err)
    res.status(500).json({ db: 'error', error: err.message })
  }
})

app.use('/api/auth', authRoutes)
app.use('/api/users', usersRoutes)
app.use('/api/workers', workersRoutes)
app.use('/api/jobs', jobsRoutes)
app.use('/api/chats', chatsRoutes)
app.use('/api/complaints', complaintsRoutes)
app.use('/api/categories', categoriesRoutes)
app.use('/api/settings', settingsRoutes)

app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ error: 'Server error' })
})

app.listen(port, () => {
  console.log(`SevaLink backend running on http://localhost:${port}`)
})
