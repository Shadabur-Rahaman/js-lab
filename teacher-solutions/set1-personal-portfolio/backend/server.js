require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createApp(customPool) {
  const app = express();
  const allowedOrigins = (process.env.ALLOWED_ORIGIN || "http://127.0.0.1:5500,http://localhost:5500")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  app.use(cors({ origin: (origin, cb) => cb(null, !origin || allowedOrigins.includes(origin)) }));
  app.use(express.json({ limit: "16kb" }));
  app.use((err, _req, res, next) => {
    if (err && err.type === "entity.parse.failed") {
      return res.status(400).json({ error: "Invalid JSON body." });
    }
    next(err);
  });

  const pool =
    customPool ||
    mysql.createPool({
      host: process.env.DB_HOST || "127.0.0.1",
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME || "portfolio_db",
      waitForConnections: true,
      connectionLimit: 10,
    });

  app.get("/api/health", async (_req, res) => {
    try {
      await pool.execute("SELECT 1");
      res.json({ ok: true, database: "connected" });
    } catch {
      res.status(503).json({ ok: false, error: "Database unavailable." });
    }
  });

  app.post("/api/contact", async (req, res) => {
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    const email = typeof req.body?.email === "string" ? req.body.email.trim() : "";
    const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";

    const details = {};
    if (!name) details.name = "Please enter your name.";
    else if (name.length > 100) details.name = "Name must be 100 characters or fewer.";

    if (!email) details.email = "Please enter your email address.";
    else if (email.length > 150 || !EMAIL_RE.test(email)) {
      details.email = "Enter a valid email like name@example.com.";
    }

    if (!message) details.message = "Please enter a message.";
    else if (message.length > 1000) details.message = "Message must be 1000 characters or fewer.";

    if (Object.keys(details).length > 0) {
      return res.status(400).json({ error: "Please fix the invalid fields.", details });
    }

    try {
      const [result] = await pool.execute(
        "INSERT INTO contact_messages (name, email, message) VALUES (?, ?, ?)",
        [name, email, message]
      );
      return res.status(201).json({
        id: result.insertId,
        message: "Thank you! Your message has been saved.",
      });
    } catch (err) {
      console.error("POST /api/contact failed:", err.code || err.message);
      return res.status(500).json({ error: "Unable to save your message right now." });
    }
  });

  return { app, pool };
}

if (require.main === module) {
  const PORT = Number(process.env.PORT) || 3000;
  const { app } = createApp();
  app.listen(PORT, () => {
    console.log(`Portfolio backend running at http://localhost:${PORT}`);
  });
}

module.exports = { createApp };
