// server/seed.js
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const pool = require('./db');

async function insert(row){
  const q = `INSERT INTO questions
   (subject, question_text, option_a, option_b, option_c, option_d, answer, difficulty, tags)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  const params = [
    row.subject || 'General',
    row.question_text,
    row.option_a || null,
    row.option_b || null,
    row.option_c || null,
    row.option_d || null,
    (row.answer || '').toString().trim(),
    row.difficulty || 'Unknown',
    row.tags || ''
  ];
  await pool.execute(q, params);
}

async function run(){
  const filePath = path.join(__dirname, '../data/combined_dataset.csv');
  const rows = [];

  fs.createReadStream(filePath)
    .pipe(csv())
    .on('data', (data) => rows.push(data))
    .on('end', async () => {
      for (const r of rows){
        try { 
          await insert(r); 
        } catch(e){ 
          console.error('Insert error:', e.message); 
        }
      }
      console.log('✅ Seeding complete!');
      process.exit(0);
    });
}

run();
