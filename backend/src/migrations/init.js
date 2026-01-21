const pool = require("../db");
const { v4: uuidv4 } = require("uuid");

async function init() {
  console.log("DB Migration: starting...");

  await pool.query(`
    CREATE TABLE IF NOT EXISTS merchants (
      id UUID PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      api_key VARCHAR(64) UNIQUE NOT NULL,
      api_secret VARCHAR(64) NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);

  console.log("DB Migration: merchants table created");

  process.exit(0);
}

init().catch(err => {
  console.error(err);
  process.exit(1);
});
