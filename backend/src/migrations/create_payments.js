const pool = require("../db");

(async () => {
  console.log("DB Migration: payments table");

  await pool.query(`
    CREATE TABLE IF NOT EXISTS payments (
      id VARCHAR(64) PRIMARY KEY,
      merchant_id UUID NOT NULL REFERENCES merchants(id),
      order_id VARCHAR(64) NOT NULL,
      amount INTEGER NOT NULL,
      currency VARCHAR(10) NOT NULL,
      method VARCHAR(20) NOT NULL,
      vpa VARCHAR(100),
      status VARCHAR(20) NOT NULL DEFAULT 'processing',
      captured BOOLEAN NOT NULL DEFAULT false,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `);

  console.log("DB Migration: payments table created");
})();
