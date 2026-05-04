require('dotenv').config()
const express = require('express')
const cors = require('cors')
const path = require('path')
const crypto = require('crypto')   // ✅ ADD HERE
const { initDB } = require('./db/schema')

const app = express()

// Middleware
app.use(cors({ origin: 'http://localhost:5173', credentials: true }))
app.use(express.json())

// Init DB
initDB()

// ================= API ROUTES =================
app.use('/api/auth', require('./routes/auth'))
app.use('/api/animals', require('./routes/animals'))
app.use('/api/amu', require('./routes/amu'))
app.use('/api/mrl', require('./routes/mrl'))
app.use('/api/alerts', require('./routes/alerts'))

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() })
})

// ✅ ADD YOUR INTEGRITY API HERE
app.get('/api/integrity/hash', (req, res) => {
  const { db } = require('./db/schema')
  const records = db.prepare('SELECT * FROM amu_records ORDER BY id').all()

  const dataString = JSON.stringify(records)
  const hash = crypto.createHash('sha256').update(dataString).digest('hex')

  res.json({
    hash,
    recordCount: records.length,
    timestamp: new Date().toISOString(),
    message: 'SHA-256 hash of all AMU records — ensures data integrity'
  })
})


// ================= FRONTEND =================

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../frontend/dist')))

// Catch all non-API routes → send React app
app.get('/*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/dist/index.html'))
})


// ================= ERROR HANDLER =================
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ message: 'Internal server error' })
})


// ================= START SERVER =================
const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`🚀 FarmGuard running at http://localhost:${PORT}`)
})