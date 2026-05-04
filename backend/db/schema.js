const Database = require('better-sqlite3')
const path = require('path')

const db = new Database(path.join(__dirname, 'farmguard.db'))

function initDB() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('admin','vet','farmer')),
      farm_id TEXT DEFAULT 'TN-KRK-0042',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS animals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      animal_id TEXT UNIQUE NOT NULL,
      tag TEXT NOT NULL,
      species TEXT NOT NULL,
      breed TEXT,
      weight REAL,
      age_months INTEGER,
      sex TEXT CHECK(sex IN ('Male','Female')),
      location TEXT,
      status TEXT DEFAULT 'Healthy',
      farm_id TEXT DEFAULT 'TN-KRK-0042',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS amu_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      animal_id TEXT NOT NULL,
      drug_name TEXT NOT NULL,
      drug_class TEXT,
      dose TEXT NOT NULL,
      unit TEXT DEFAULT 'mg/kg',
      route TEXT NOT NULL,
      frequency TEXT,
      duration_days INTEGER,
      reason TEXT NOT NULL,
      vet_name TEXT NOT NULL,
      prescription_no TEXT,
      withdrawal_days INTEGER DEFAULT 0,
      treatment_date DATE NOT NULL,
      end_date DATE,
      notes TEXT,
      farm_id TEXT DEFAULT 'TN-KRK-0042',
      created_by INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(animal_id) REFERENCES animals(animal_id)
    );

    CREATE TABLE IF NOT EXISTS mrl_standards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      drug_name TEXT NOT NULL,
      species TEXT NOT NULL,
      tissue TEXT NOT NULL,
      limit_ppb REAL NOT NULL,
      unit TEXT DEFAULT 'ppb',
      regulatory_body TEXT DEFAULT 'FSSAI',
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS mrl_tests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      animal_id TEXT NOT NULL,
      drug_name TEXT NOT NULL,
      tissue TEXT NOT NULL,
      detected_ppb REAL NOT NULL,
      test_date DATE NOT NULL,
      lab_name TEXT,
      status TEXT DEFAULT 'Pending',
      farm_id TEXT DEFAULT 'TN-KRK-0042',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL CHECK(type IN ('danger','warning','info')),
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      animal_id TEXT,
      is_read INTEGER DEFAULT 0,
      farm_id TEXT DEFAULT 'TN-KRK-0042',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `)
  console.log('✅ Database tables ready')
}

module.exports = { db, initDB }