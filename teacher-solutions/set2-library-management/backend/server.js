require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\d{10}$/;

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
      database: process.env.DB_NAME || "library_management_db",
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

  app.post("/api/members", async (req, res) => {
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    const email = typeof req.body?.email === "string" ? req.body.email.trim() : "";
    const phone = typeof req.body?.phone === "string" ? req.body.phone.trim() : "";
    const address = typeof req.body?.address === "string" ? req.body.address.trim() : "";

    const details = {};
    if (!name) details.name = "Full name is required.";
    else if (name.length > 100) details.name = "Name must be 100 characters or fewer.";

    if (!email) details.email = "Email is required.";
    else if (email.length > 150 || !EMAIL_RE.test(email)) details.email = "Enter a valid email address.";

    if (!phone) details.phone = "Phone number is required.";
    else if (!PHONE_RE.test(phone)) details.phone = "Enter an exact 10-digit phone number.";

    if (!address) details.address = "Address is required.";
    else if (address.length > 300) details.address = "Address must be 300 characters or fewer.";

    if (Object.keys(details).length > 0) {
      return res.status(400).json({ error: "Please correct the invalid fields.", details });
    }

    try {
      const [result] = await pool.execute(
        "INSERT INTO members (name, email, phone, address) VALUES (?, ?, ?, ?)",
        [name, email, phone, address]
      );
      return res.status(201).json({
        id: result.insertId,
        message: "Membership registered! Welcome to City Central Library.",
      });
    } catch (err) {
      console.error("POST /api/members failed:", err.code || err.message);
      return res.status(500).json({ error: "Unable to complete registration right now." });
    }
  });

  return { app, pool };
}

if (require.main === module) {
  const PORT = Number(process.env.PORT) || 3001;
  const { app } = createApp();
  app.listen(PORT, () => console.log(`Library Management backend at http://localhost:${PORT}`));
}

module.exports = { createApp };
