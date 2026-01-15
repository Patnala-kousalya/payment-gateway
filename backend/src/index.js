const express = require("express");
const pool = require("./db");

const app = express();
app.use(express.json());

// API Key Middleware
function checkApiKey(req, res, next) {
  const apiKey = req.headers["x-api-key"];
  if (apiKey !== "test_key_123") {
    return res.status(401).json({ error: "Invalid API Key" });
  }
  next();
}

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    message: "Server is running",
  });
});

// Create Order
app.post("/orders", checkApiKey, async (req, res) => {
  const { amount } = req.body;

  if (!amount || amount < 100) {
    return res.status(400).json({
      error: "Amount must be at least 100",
    });
  }

  const orderId = "order_" + Date.now();

  try {
    await pool.query(
      "INSERT INTO orders (id, amount, status) VALUES ($1, $2, $3)",
      [orderId, amount, "created"]
    );

    res.status(201).json({
      id: orderId,
      amount,
      status: "created",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Database error",
    });
  }
});

// Get Order
app.get("/orders/:id", checkApiKey, async (req, res) => {
  const orderId = req.params.id;

  try {
    const result = await pool.query(
      "SELECT * FROM orders WHERE id = $1",
      [orderId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Order not found",
      });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Database error",
    });
  }
});

// Create Payment
app.post("/payments", checkApiKey, async (req, res) => {
  const { order_id } = req.body;

  if (!order_id) {
    return res.status(400).json({
      error: "order_id is required",
    });
  }

  const paymentId = "pay_" + Date.now();

  try {
    const orderResult = await pool.query(
      "SELECT amount FROM orders WHERE id = $1",
      [order_id]
    );

    if (orderResult.rows.length === 0) {
      return res.status(404).json({
        error: "Order not found",
      });
    }

    const amount = orderResult.rows[0].amount;

    await pool.query(
      "INSERT INTO payments (id, order_id, amount, status) VALUES ($1, $2, $3, $4)",
      [paymentId, order_id, amount, "processing"]
    );

    res.status(201).json({
      id: paymentId,
      order_id,
      amount,
      status: "processing",
    });

    // simulate settlement
    setTimeout(async () => {
      try {
        await pool.query(
          "UPDATE payments SET status = $1 WHERE id = $2",
          ["success", paymentId]
        );
        console.log(`Payment ${paymentId} settled successfully`);
      } catch (err) {
        console.error("Settlement failed:", err);
      }
    }, 5000);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Database error",
    });
  }
});

// Get Payment
app.get("/payments/:id", checkApiKey, async (req, res) => {
  const paymentId = req.params.id;

  try {
    const result = await pool.query(
      "SELECT * FROM payments WHERE id = $1",
      [paymentId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Payment not found",
      });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Database error",
    });
  }
});

// Start Server
app.listen(8000, () => {
  console.log("Server started on port 8000");
});
