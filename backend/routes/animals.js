const express = require('express')
const { db } = require('../db/schema')
const { authMiddleware, requireRole } = require('../middleware/auth')

const router = express.Router()
router.use(authMiddleware)

router.get('/', (req, res) => {
  const animals = db.prepare('SELECT * FROM animals ORDER BY created_at DESC').all()
  res.json(animals)
})

router.get('/:id', (req, res) => {
  const animal = db.prepare('SELECT * FROM animals WHERE animal_id = ?').get(req.params.id)
  if (!animal) return res.status(404).json({ message: 'Animal not found' })
  res.json(animal)
})

router.post('/', requireRole('admin', 'vet'), (req, res) => {
  const { animal_id, tag, species, breed, weight, age_months, sex, location, status } = req.body
  if (!animal_id || !tag || !species)
    return res.status(400).json({ message: 'animal_id, tag and species are required' })
  try {
    const result = db.prepare(`
      INSERT INTO animals (animal_id,tag,species,breed,weight,age_months,sex,location,status)
      VALUES (?,?,?,?,?,?,?,?,?)
    `).run(animal_id, tag, species, breed || null, weight || null, age_months || null, sex || null, location || null, status || 'Healthy')
    res.status(201).json({ message: 'Animal added', id: result.lastInsertRowid })
  } catch (err) {
    if (err.message.includes('UNIQUE')) return res.status(409).json({ message: 'Animal ID already exists' })
    res.status(500).json({ message: 'Server error' })
  }
})

router.put('/:id', requireRole('admin', 'vet'), (req, res) => {
  const { tag, species, breed, weight, age_months, sex, location, status } = req.body
  db.prepare(`
    UPDATE animals SET tag=?,species=?,breed=?,weight=?,age_months=?,sex=?,location=?,status=?
    WHERE animal_id=?
  `).run(tag, species, breed, weight, age_months, sex, location, status, req.params.id)
  res.json({ message: 'Animal updated' })
})

router.delete('/:id', requireRole('admin'), (req, res) => {
  db.prepare('DELETE FROM animals WHERE animal_id = ?').run(req.params.id)
  res.json({ message: 'Animal deleted' })
})

module.exports = router
