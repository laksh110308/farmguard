const { db, initDB } = require('./schema')
const bcrypt = require('bcryptjs')

function seed() {
  initDB()

  // Users
  const users = [
    { name: 'Admin User',      email: 'admin@farmguard.in',  password: 'demo1234', role: 'admin'  },
    { name: 'Dr. Meena Pillai',email: 'vet@farmguard.in',    password: 'demo1234', role: 'vet'    },
    { name: 'Ravi Kumar',      email: 'farmer@farmguard.in', password: 'demo1234', role: 'farmer' },
  ]
  const insertUser = db.prepare(`
    INSERT OR IGNORE INTO users (name, email, password, role)
    VALUES (@name, @email, @password, @role)
  `)
  for (const u of users) {
    insertUser.run({ ...u, password: bcrypt.hashSync(u.password, 10) })
  }

  // Animals
  const animals = [
    { animal_id:'TN001', tag:'MH-441', species:'Cattle',  breed:'Murrah Buffalo', weight:480, age_months:36, sex:'Female', location:'Shed A', status:'Healthy'          },
    { animal_id:'TN002', tag:'MH-442', species:'Cattle',  breed:'Holstein',       weight:510, age_months:42, sex:'Female', location:'Shed A', status:'Under Treatment'   },
    { animal_id:'TN003', tag:'PL-101', species:'Poultry', breed:'BV-380',         weight:2.1, age_months:6,  sex:'Female', location:'Pen 2',  status:'Healthy'           },
    { animal_id:'TN004', tag:'SW-201', species:'Swine',   breed:'Large White',    weight:95,  age_months:18, sex:'Male',   location:'Shed B', status:'Withdrawal'        },
    { animal_id:'TN005', tag:'MH-443', species:'Cattle',  breed:'Gir',            weight:440, age_months:30, sex:'Female', location:'Shed A', status:'Healthy'           },
    { animal_id:'TN006', tag:'PL-102', species:'Poultry', breed:'Kuroiler',       weight:1.8, age_months:5,  sex:'Female', location:'Pen 2',  status:'Healthy'           },
  ]
  const insertAnimal = db.prepare(`
    INSERT OR IGNORE INTO animals
      (animal_id,tag,species,breed,weight,age_months,sex,location,status)
    VALUES
      (@animal_id,@tag,@species,@breed,@weight,@age_months,@sex,@location,@status)
  `)
  for (const a of animals) insertAnimal.run(a)

  // AMU Records
  const amuRecords = [
    { animal_id:'TN002', drug_name:'Oxytetracycline', drug_class:'Tetracycline',   dose:'10', unit:'mg/kg', route:'IM',   frequency:'Once daily', duration_days:5,  reason:'Respiratory infection',  vet_name:'Dr. Meena Pillai', prescription_no:'RX-2026-001', withdrawal_days:7,  treatment_date:'2026-04-28', end_date:'2026-05-03' },
    { animal_id:'TN004', drug_name:'Amoxicillin',     drug_class:'Penicillin',     dose:'15', unit:'mg/kg', route:'Oral', frequency:'Twice daily', duration_days:7,  reason:'GI infection',           vet_name:'Dr. Raj Kumar',    prescription_no:'RX-2026-002', withdrawal_days:10, treatment_date:'2026-04-25', end_date:'2026-05-02' },
    { animal_id:'TN002', drug_name:'Enrofloxacin',    drug_class:'Fluoroquinolone',dose:'5',  unit:'mg/kg', route:'SC',   frequency:'Once daily', duration_days:5,  reason:'Secondary infection',    vet_name:'Dr. Meena Pillai', prescription_no:'RX-2026-003', withdrawal_days:14, treatment_date:'2026-04-20', end_date:'2026-04-25' },
    { animal_id:'TN001', drug_name:'Penicillin G',    drug_class:'Penicillin',     dose:'22000',unit:'IU/kg',route:'IM', frequency:'Twice daily', duration_days:4,  reason:'Mastitis',               vet_name:'Dr. Rao',          prescription_no:'RX-2026-004', withdrawal_days:4,  treatment_date:'2026-04-15', end_date:'2026-04-19' },
  ]
  const insertAMU = db.prepare(`
    INSERT OR IGNORE INTO amu_records
      (animal_id,drug_name,drug_class,dose,unit,route,frequency,duration_days,
       reason,vet_name,prescription_no,withdrawal_days,treatment_date,end_date)
    VALUES
      (@animal_id,@drug_name,@drug_class,@dose,@unit,@route,@frequency,@duration_days,
       @reason,@vet_name,@prescription_no,@withdrawal_days,@treatment_date,@end_date)
  `)
  for (const r of amuRecords) insertAMU.run(r)

  // MRL Standards
  const mrlStandards = [
    { drug_name:'Oxytetracycline', species:'Cattle',  tissue:'Muscle', limit_ppb:200, regulatory_body:'FSSAI' },
    { drug_name:'Oxytetracycline', species:'Cattle',  tissue:'Milk',   limit_ppb:100, regulatory_body:'FSSAI' },
    { drug_name:'Amoxicillin',     species:'Swine',   tissue:'Muscle', limit_ppb:50,  regulatory_body:'FSSAI' },
    { drug_name:'Amoxicillin',     species:'Poultry', tissue:'Muscle', limit_ppb:50,  regulatory_body:'FSSAI' },
    { drug_name:'Enrofloxacin',    species:'Cattle',  tissue:'Muscle', limit_ppb:100, regulatory_body:'FSSAI' },
    { drug_name:'Penicillin G',    species:'Cattle',  tissue:'Milk',   limit_ppb:4,   regulatory_body:'FSSAI' },
  ]
  const insertMRL = db.prepare(`
    INSERT OR IGNORE INTO mrl_standards (drug_name,species,tissue,limit_ppb,regulatory_body)
    VALUES (@drug_name,@species,@tissue,@limit_ppb,@regulatory_body)
  `)
  for (const m of mrlStandards) insertMRL.run(m)

  // MRL Test Results
  const mrlTests = [
    { animal_id:'TN002', drug_name:'Oxytetracycline', tissue:'Milk',   detected_ppb:112, test_date:'2026-05-01', lab_name:'TANUVAS Lab', status:'Exceeded'  },
    { animal_id:'TN002', drug_name:'Oxytetracycline', tissue:'Muscle', detected_ppb:85,  test_date:'2026-05-01', lab_name:'TANUVAS Lab', status:'Compliant'  },
    { animal_id:'TN004', drug_name:'Amoxicillin',     tissue:'Muscle', detected_ppb:38,  test_date:'2026-04-30', lab_name:'TANUVAS Lab', status:'Compliant'  },
    { animal_id:'TN002', drug_name:'Enrofloxacin',    tissue:'Muscle', detected_ppb:97,  test_date:'2026-04-28', lab_name:'TANUVAS Lab', status:'Warning'    },
    { animal_id:'TN001', drug_name:'Penicillin G',    tissue:'Milk',   detected_ppb:1,   test_date:'2026-04-22', lab_name:'TANUVAS Lab', status:'Compliant'  },
  ]
  const insertTest = db.prepare(`
    INSERT OR IGNORE INTO mrl_tests (animal_id,drug_name,tissue,detected_ppb,test_date,lab_name,status)
    VALUES (@animal_id,@drug_name,@tissue,@detected_ppb,@test_date,@lab_name,@status)
  `)
  for (const t of mrlTests) insertTest.run(t)

  // Alerts
  const alerts = [
    { type:'danger',  title:'MRL Exceeded – Oxytetracycline in Milk', message:'Animal TN002. Detected: 112 ppb, Limit: 100 ppb. Milk sale on hold.', animal_id:'TN002' },
    { type:'warning', title:'Withdrawal period ending – TN004',        message:'Amoxicillin withdrawal ends today. Schedule residue test before slaughter.', animal_id:'TN004' },
    { type:'warning', title:'High AMU trend – Shed A',                 message:'3 antimicrobial treatments this month for Shed A animals.', animal_id:null },
    { type:'info',    title:'Treatment completed – TN001',             message:'Penicillin G treatment complete. Withdrawal period cleared.', animal_id:'TN001' },
  ]
  const insertAlert = db.prepare(`
    INSERT OR IGNORE INTO alerts (type,title,message,animal_id)
    VALUES (@type,@title,@message,@animal_id)
  `)
  for (const a of alerts) insertAlert.run(a)

  console.log('✅ Seed data inserted')
}

seed()