const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const apiAuth = require("./middleware/auth");

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// TEST AUTH ROUTE
app.get("/api/v1/me", apiAuth, (req, res) => {
  res.json({
    merchant_id: req.merchant.id,
    email: req.merchant.email
  });
});
const { v4: uuidv4 } = require("uuid");

const pool = require("./db");

app.post("/api/v1/payments", apiAuth, async (req, res) => {
  try {
    const { order_id, amount, currency, method, vpa } = req.body;

    if (!order_id || !amount || !currency || !method) {
      return res.status(400).json({
        error: "order_id, amount, currency and method are required"
      });
    }

    const paymentId = "pay_" + uuidv4().replace(/-/g, "").slice(0, 16);

    await pool.query(
      `
      INSERT INTO payments (id, merchant_id, order_id, amount, currency, method, vpa, status, captured)
      VALUES ($1, $2, $3, $4, $5, $6, $7, 'success', false)
      `,
      [
        paymentId,
        req.merchant.id,
        order_id,
        amount,
        currency,
        method,
        vpa ?? null
      ]
    );

    return res.status(201).json({
      id: paymentId,
      order_id,
      amount,
      currency,
      method,
      status: "success",
      captured: false
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "internal server error" });
  }
});
app.post("/api/v1/payments/:id/capture", apiAuth, async (req, res) => {
  try {
    const paymentId = req.params.id;

    const result = await pool.query(
      `UPDATE payments SET status = 'captured', captured = true WHERE id = $1 RETURNING id`,
      [paymentId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "payment not found" });
    }

    return res.json({
      id: paymentId,
      status: "captured"
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "internal server error" });
  }
});

app.get("/api/v1/payments", apiAuth, async (req, res) => {
  const result = await pool.query(
    "SELECT id, order_id, amount, currency, method, status, captured FROM payments WHERE merchant_id=$1",
    [req.merchant.id]
  );
  res.json(result.rows);
});

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => console.log(`API running on port ${PORT}`));
