require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const rateLimit = require("express-rate-limit");
const mysql = require("mysql2/promise");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SALT_ROUNDS = 10;

function createApp(customPool) {
  const app = express();
  const allowedOrigins = (process.env.ALLOWED_ORIGIN || "http://127.0.0.1:5500,http://localhost:5500")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  app.use(cors({ origin: (origin, cb) => cb(null, !origin || allowedOrigins.includes(origin)) }));
  app.use(express.json({ limit: "8kb" }));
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
      database: process.env.DB_NAME || "local_library_db",
      waitForConnections: true,
      connectionLimit: 10,
    });

  const registerLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 50,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many registration attempts. Please try again later." },
  });

  app.get("/api/health", async (_req, res) => {
    try {
      await pool.execute("SELECT 1");
      res.json({ ok: true, database: "connected" });
    } catch {
      res.status(503).json({ ok: false, error: "Database unavailable." });
    }
  });

  app.post("/api/register", registerLimiter, async (req, res) => {
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";

    const details = {};
    if (!name) details.name = "Name is required.";
    else if (name.length > 100) details.name = "Name must be 100 characters or fewer.";

    if (!email) details.email = "Email is required.";
    else if (email.length > 150 || !EMAIL_RE.test(email)) details.email = "Enter a valid email address.";

    if (!password) details.password = "Password is required.";
    else if (password.length < 6) {
      details.password = "Password must be at least 6 characters (12+ recommended for real accounts).";
    } else if (Buffer.byteLength(password, "utf8") > 72) {
      details.password = "Password must be 72 bytes or fewer.";
    }

    if (Object.keys(details).length > 0) {
      return res.status(400).json({ error: "Please fix the invalid fields.", details });
    }

    try {
      const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
      const [result] = await pool.execute(
        "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
        [name, email, passwordHash]
      );
      return res.status(201).json({
        id: result.insertId,
        name,
        email,
        message: "Account created successfully!",
      });
    } catch (err) {
      if (err && err.code === "ER_DUP_ENTRY") {
        return res.status(409).json({
          error: "An account with this email already exists.",
          details: { email: "This email is already registered." },
        });
      }
      console.error("POST /api/register failed:", err.code || err.message);
      return res.status(500).json({ error: "Unable to create account right now." });
    }
  });

  return { app, pool };
}

if (require.main === module) {
  const PORT = Number(process.env.PORT) || 3002;
  const { app } = createApp();
  app.listen(PORT, () => console.log(`Local Library backend at http://localhost:${PORT}`));
}

module.exports = { createApp };
