const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
require('dotenv').config();

const DATABASE_URL = process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/ev_charger';
const pool = new Pool({ connectionString: DATABASE_URL });

async function run() {
  try {
    const sqlPath = path.join(__dirname, '..', 'migrations', 'schema.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    const statements = sql.split(/;\s*\n/).map(s => s.trim()).filter(Boolean);
    for (const stmt of statements) {
      console.log('Running:', stmt.split('\n')[0].slice(0,120));
      await pool.query(stmt);
    }
    console.log('Migrations applied');
  } catch (err) {
    console.error('Migration error', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

run();
