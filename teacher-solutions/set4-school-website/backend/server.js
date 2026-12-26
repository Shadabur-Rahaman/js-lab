require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_CLASSES = new Set([
  "Class 1", "Class 2", "Class 3", "Class 4", "Class 5",
  "Class 6", "Class 7", "Class 8", "Class 9", "Class 10",
]);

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
      database: process.env.DB_NAME || "school_db",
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

  // Privacy rule: admission enquiries are write-only for public visitors (no public GET route).
  app.post("/api/admissions", async (req, res) => {
    const studentName = typeof req.body?.student_name === "string" ? req.body.student_name.trim() : "";
    const parentEmail = typeof req.body?.parent_email === "string" ? req.body.parent_email.trim() : "";
    const className = typeof req.body?.class_name === "string" ? req.body.class_name.trim() : "";
    const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";

    const details = {};
    if (!studentName) details["student-name"] = "Student name is required.";
    else if (studentName.length > 100) details["student-name"] = "Student name must be 100 characters or fewer.";

    if (!parentEmail) details["parent-email"] = "Parent email is required.";
    else if (parentEmail.length > 150 || !EMAIL_RE.test(parentEmail)) {
      details["parent-email"] = "Enter a valid parent email address.";
    }

    if (!className) details["class-name"] = "Please select a class.";
    else if (!ALLOWED_CLASSES.has(className)) {
      details["class-name"] = "Select a valid class between Class 1 and Class 10.";
    }

    if (!message) details.message = "Enquiry message is required.";
    else if (message.length > 1000) details.message = "Message must be 1000 characters or fewer.";

    if (Object.keys(details).length > 0) {
      return res.status(400).json({ error: "Please fix the invalid fields.", details });
    }

    try {
      const [result] = await pool.execute(
        "INSERT INTO admission_enquiries (student_name, parent_email, class_name, message) VALUES (?, ?, ?, ?)",
        [studentName, parentEmail, className, message]
      );
      return res.status(201).json({
        id: result.insertId,
        message: "Thank you! Your admission enquiry has been received privately.",
      });
    } catch (err) {
      console.error("POST /api/admissions failed:", err.code || err.message);
      return res.status(500).json({ error: "Unable to submit enquiry right now." });
    }
  });

  return { app, pool };
}

if (require.main === module) {
  const PORT = Number(process.env.PORT) || 3003;
  const { app } = createApp();
  app.listen(PORT, () => console.log(`School Website backend at http://localhost:${PORT}`));
}

module.exports = { createApp };
