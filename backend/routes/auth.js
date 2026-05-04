const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { db } = require('../db/schema')

const router = express.Router()

router.post('/login', (req, res) => {
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ message: 'Email and password required' })

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email)
  if (!user) return res.status(401).json({ message: 'Invalid email or password' })

  const valid = bcrypt.compareSync(password, user.password)
  if (!valid) return res.status(401).json({ message: 'Invalid email or password' })

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role, farm_id: user.farm_id },
    process.env.JWT_SECRET || 'farmguard_secret',
    { expiresIn: '7d' }
  )

  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, farm_id: user.farm_id } })
})

router.post('/register', async (req, res) => {
  const { name, email, password, role } = req.body
  if (!name || !email || !password) return res.status(400).json({ message: 'All fields required' })

  const hashed = bcrypt.hashSync(password, 10)
  try {
    const result = db.prepare(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)'
    ).run(name, email, hashed, role || 'farmer')
    res.status(201).json({ message: 'User created', id: result.lastInsertRowid })
  } catch (err) {
    if (err.message.includes('UNIQUE')) return res.status(409).json({ message: 'Email already exists' })
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
