const express = require('express')
const { db } = require('../db/schema')
const { authMiddleware, requireRole } = require('../middleware/auth')

const router = express.Router()
router.use(authMiddleware)

router.get('/', (req, res) => {
  const records = db.prepare(`
    SELECT a.*, an.species, an.tag, an.location
    FROM amu_records a
    LEFT JOIN animals an ON a.animal_id = an.animal_id
    ORDER BY a.treatment_date DESC
  `).all()
  const today = new Date()
  const enriched = records.map(r => {
    const endDate = new Date(r.end_date || r.treatment_date)
    const clearDate = new Date(endDate)
    clearDate.setDate(clearDate.getDate() + r.withdrawal_days)
    const daysLeft = Math.ceil((clearDate - today) / (1000 * 60 * 60 * 24))
    return { ...r, withdrawal_clear_date: clearDate.toISOString().split('T')[0], days_left: daysLeft }
  })
  res.json(enriched)
})

router.get('/animal/:id', (req, res) => {
  const records = db.prepare('SELECT * FROM amu_records WHERE animal_id = ? ORDER BY treatment_date DESC').all(req.params.id)
  res.json(records)
})

router.get('/stats/summary', (req, res) => {
  const total = db.prepare('SELECT COUNT(*) as count FROM amu_records').get()
  const thisMonth = db.prepare(`SELECT COUNT(*) as count FROM amu_records WHERE strftime('%Y-%m', treatment_date) = strftime('%Y-%m', 'now')`).get()
  const byDrug = db.prepare(`SELECT drug_name, COUNT(*) as count FROM amu_records GROUP BY drug_name ORDER BY count DESC`).all()
  const bySpecies = db.prepare(`SELECT an.species, COUNT(*) as count FROM amu_records a LEFT JOIN animals an ON a.animal_id=an.animal_id GROUP BY an.species`).all()
  const monthly = db.prepare(`SELECT strftime('%Y-%m', treatment_date) as month, COUNT(*) as count FROM amu_records GROUP BY month ORDER BY month DESC LIMIT 6`).all()
  res.json({ total: total.count, thisMonth: thisMonth.count, byDrug, bySpecies, monthly: monthly.reverse() })
})

router.post('/', requireRole('admin', 'vet'), (req, res) => {
  const { animal_id, drug_name, drug_class, dose, unit, route, frequency, duration_days, reason, vet_name, prescription_no, withdrawal_days, treatment_date, end_date, notes } = req.body
  if (!animal_id || !drug_name || !dose || !route || !reason || !vet_name || !treatment_date)
    return res.status(400).json({ message: 'Missing required fields' })
  try {
    const result = db.prepare(`
      INSERT INTO amu_records (animal_id,drug_name,drug_class,dose,unit,route,frequency,duration_days,reason,vet_name,prescription_no,withdrawal_days,treatment_date,end_date,notes,created_by)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `).run(animal_id, drug_name, drug_class || null, dose, unit || 'mg/kg', route, frequency || null, duration_days || null, reason, vet_name, prescription_no || null, withdrawal_days || 0, treatment_date, end_date || null, notes || null, req.user.id)
    db.prepare(`UPDATE animals SET status='Under Treatment' WHERE animal_id=?`).run(animal_id)
    if (withdrawal_days > 0) {
      db.prepare(`INSERT INTO alerts (type,title,message,animal_id) VALUES ('warning',?,?,?)`).run(
        `Withdrawal period started - ${animal_id}`,
        `${drug_name} treatment. ${withdrawal_days} day withdrawal period.`,
        animal_id
      )
    }
    res.status(201).json({ message: 'AMU record added', id: result.lastInsertRowid })
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

router.delete('/:id', requireRole('admin'), (req, res) => {
  db.prepare('DELETE FROM amu_records WHERE id = ?').run(req.params.id)
  res.json({ message: 'Record deleted' })
})

module.exports = router
