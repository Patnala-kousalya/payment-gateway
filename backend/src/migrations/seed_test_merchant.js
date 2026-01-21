const pool = require("../db");
const crypto = require("crypto");

async function seed() {
  console.log("Seeding test merchant...");

  const email = "test@example.com";
  const name = "Test Merchant";

  const api_key = "key_test_abc123";
  const api_secret = "secret_test_xyz789";

  const result = await pool.query(
    `SELECT id FROM merchants WHERE email = $1`,
    [email]
  );

  if (result.rows.length === 0) {
    await pool.query(
      `INSERT INTO merchants (id, name, email, api_key, api_secret)
       VALUES (gen_random_uuid(), $1, $2, $3, $4)`,
      [name, email, api_key, api_secret]
    );

    console.log("Test merchant created:", email);
  } else {
    console.log("Test merchant already exists");
  }

  process.exit(0);
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
