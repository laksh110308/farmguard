const express = require('express')
const { db } = require('../db/schema')
const { authMiddleware, requireRole } = require('../middleware/auth')

const router = express.Router()
router.use(authMiddleware)

router.get('/standards', (req, res) => {
  const standards = db.prepare('SELECT * FROM mrl_standards ORDER BY drug_name').all()
  res.json(standards)
})

router.get('/tests', (req, res) => {
  const tests = db.prepare(`
    SELECT t.*, a.species, a.tag, a.location, s.limit_ppb,
           CASE
             WHEN t.detected_ppb > s.limit_ppb THEN 'Exceeded'
             WHEN t.detected_ppb > s.limit_ppb * 0.8 THEN 'Warning'
             ELSE 'Compliant'
           END as compliance_status
    FROM mrl_tests t
    LEFT JOIN animals a ON t.animal_id = a.animal_id
    LEFT JOIN mrl_standards s ON t.drug_name = s.drug_name AND a.species = s.species AND t.tissue = s.tissue
    ORDER BY t.test_date DESC
  `).all()
  res.json(tests)
})

router.get('/summary', (req, res) => {
  const summary = db.prepare(`
    SELECT
      SUM(CASE WHEN t.detected_ppb <= s.limit_ppb * 0.8 THEN 1 ELSE 0 END) as compliant,
      SUM(CASE WHEN t.detected_ppb > s.limit_ppb * 0.8 AND t.detected_ppb <= s.limit_ppb THEN 1 ELSE 0 END) as warning,
      SUM(CASE WHEN t.detected_ppb > s.limit_ppb THEN 1 ELSE 0 END) as exceeded,
      COUNT(*) as total
    FROM mrl_tests t
    LEFT JOIN animals a ON t.animal_id = a.animal_id
    LEFT JOIN mrl_standards s ON t.drug_name = s.drug_name AND a.species = s.species AND t.tissue = s.tissue
  `).get()
  res.json(summary)
})

router.post('/tests', requireRole('admin', 'vet'), (req, res) => {
  const { animal_id, drug_name, tissue, detected_ppb, test_date, lab_name } = req.body
  if (!animal_id || !drug_name || !tissue || detected_ppb === undefined || !test_date)
    return res.status(400).json({ message: 'Missing required fields' })

  const animal = db.prepare('SELECT species FROM animals WHERE animal_id = ?').get(animal_id)
  const standard = db.prepare('SELECT * FROM mrl_standards WHERE drug_name=? AND species=? AND tissue=?').get(drug_name, animal?.species, tissue)

  let status = 'Compliant'
  if (standard) {
    if (detected_ppb > standard.limit_ppb) {
      status = 'Exceeded'
      db.prepare(`INSERT INTO alerts (type,title,message,animal_id) VALUES ('danger',?,?,?)`).run(
        `MRL Exceeded - ${drug_name} in ${tissue}`,
        `Animal ${animal_id}. Detected: ${detected_ppb} ppb, Limit: ${standard.limit_ppb} ppb.`,
        animal_id
      )
    } else if (detected_ppb > standard.limit_ppb * 0.8) {
      status = 'Warning'
    }
  }

  const result = db.prepare(`INSERT INTO mrl_tests (animal_id,drug_name,tissue,detected_ppb,test_date,lab_name,status) VALUES (?,?,?,?,?,?,?)`).run(animal_id, drug_name, tissue, detected_ppb, test_date, lab_name || null, status)
  res.status(201).json({ message: 'Test result added', id: result.lastInsertRowid, status })
})

module.exports = router
