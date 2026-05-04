const express = require('express')
const { db } = require('../db/schema')
const { authMiddleware } = require('../middleware/auth')

const router = express.Router()
router.use(authMiddleware)

router.get('/', (req, res) => {
  const alerts = db.prepare('SELECT * FROM alerts ORDER BY created_at DESC').all()
  res.json(alerts)
})

router.get('/unread-count', (req, res) => {
  const result = db.prepare('SELECT COUNT(*) as count FROM alerts WHERE is_read = 0').get()
  res.json({ count: result.count })
})

router.patch('/mark-all-read', (req, res) => {
  db.prepare('UPDATE alerts SET is_read = 1').run()
  res.json({ message: 'All marked as read' })
})

router.patch('/:id/read', (req, res) => {
  db.prepare('UPDATE alerts SET is_read = 1 WHERE id = ?').run(req.params.id)
  res.json({ message: 'Marked as read' })
})

module.exports = router
