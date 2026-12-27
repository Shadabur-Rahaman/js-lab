import { strToU8, zipSync } from 'fflate'

export function buildMysqlStarterFiles(): Record<string, string> {
  return {
    'README.md': `# JS LAB — Days 19–21 Local Node.js + Express + MySQL Starter

Run this project on your own computer to practise real **MySQL Server** + **Node.js** + **Express** + **mysql2** alongside the JS LAB SQL Playground.

## Prerequisites
- Node.js 18 or newer (\`node -v\`)
- Local MySQL Community Server 8.x (with MySQL Workbench or \`mysql\` CLI)

## Quick Start
1. Open MySQL Workbench (or \`mysql -u root -p\`) and run \`database/schema.sql\`.
2. Open a terminal in \`backend/\`:
   \`\`\`bash
   cp .env.example .env
   npm install
   \`\`\`
3. Edit \`backend/.env\` and enter **your own local MySQL password** (never share or commit \`.env\`).
4. Start the backend server:
   \`\`\`bash
   npm start
   \`\`\`
5. Open \`http://localhost:3000\` in your browser. Submit the Student Registration form and run \`SELECT * FROM students;\` in MySQL to verify the saved row!
`,
    'database/schema.sql': `-- JS LAB Days 19-21 — Real MySQL 8.0 Schema
CREATE DATABASE IF NOT EXISTS js_lab
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE js_lab;

CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  course VARCHAR(50) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT IGNORE INTO students (name, email, course) VALUES
  ('Aisha', 'aisha@jslab.example', 'JavaScript'),
  ('Ravi', 'ravi@jslab.example', 'Python'),
  ('Nina', 'nina@jslab.example', 'JavaScript'),
  ('Sara', 'sara@jslab.example', 'Web Design');

SELECT * FROM students;
`,
    'backend/package.json': JSON.stringify(
      {
        name: 'js-lab-days19-21-mysql-starter',
        version: '1.0.0',
        private: true,
        scripts: {
          start: 'node server.js',
        },
        dependencies: {
          dotenv: '^16.4.5',
          express: '^4.21.2',
          mysql2: '^3.11.5',
        },
      },
      null,
      2,
    ),
    'backend/.env.example': `# Copy to .env and fill in your OWN local MySQL credentials.
# NEVER commit .env or put database passwords in frontend JavaScript.
PORT=3000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=replace_with_your_local_mysql_password
DB_NAME=js_lab
`,
    'backend/server.js': `require("dotenv").config();
const path = require("node:path");
const express = require("express");
const mysql = require("mysql2/promise");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const EMAIL_RE = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;

app.use(express.json({ limit: "16kb" }));
app.use(express.static(path.join(__dirname, "../frontend")));

const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || "js_lab",
  waitForConnections: true,
  connectionLimit: 10,
});

// Day 20 — GET /api/students
app.get("/api/students", async (_req, res) => {
  try {
    const [rows] = await pool.execute(
      "SELECT id, name, email, course FROM students ORDER BY id ASC"
    );
    res.json({ students: rows });
  } catch (err) {
    console.error("GET /api/students failed:", err.code || err.message);
    res.status(500).json({ error: "Unable to load students from MySQL." });
  }
});

// Day 21 — POST /api/students (server validation + parameterized SQL)
app.post("/api/students", async (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const course = typeof req.body?.course === "string" ? req.body.course.trim() : "";

  if (!name || name.length > 100) {
    return res.status(400).json({ error: "Name is required (max 100 chars)." });
  }
  if (!email || email.length > 150 || !EMAIL_RE.test(email)) {
    return res.status(400).json({ error: "A valid email address is required." });
  }
  if (!course || course.length > 50) {
    return res.status(400).json({ error: "Course is required (max 50 chars)." });
  }

  try {
    const [result] = await pool.execute(
      "INSERT INTO students (name, email, course) VALUES (?, ?, ?)",
      [name, email, course]
    );
    res.status(201).json({ id: result.insertId, name, email, course });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "A student with this email already exists." });
    }
    console.error("POST /api/students failed:", err.code || err.message);
    res.status(500).json({ error: "Unable to save student." });
  }
});

app.listen(PORT, () => {
  console.log(\`JS LAB local MySQL app running at http://localhost:\${PORT}\`);
});
`,
    'frontend/index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>JS LAB — Student Registration (MySQL)</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <main class="container">
    <h1>Student Registration</h1>
    <p>Submits via <code>fetch()</code> POST to Express, saves to local MySQL, and reloads via GET.</p>

    <form id="student-form" novalidate>
      <label for="name">Name</label>
      <input id="name" name="name" type="text" required placeholder="e.g. Meera" />

      <label for="email">Email</label>
      <input id="email" name="email" type="email" required placeholder="e.g. meera@jslab.example" />

      <label for="course">Course</label>
      <input id="course" name="course" type="text" required placeholder="e.g. JavaScript" />

      <button type="submit">Save Student</button>
      <p id="status" role="status" aria-live="polite"></p>
    </form>

    <h2>Registered Students</h2>
    <table>
      <thead>
        <tr><th>ID</th><th>Name</th><th>Email</th><th>Course</th></tr>
      </thead>
      <tbody id="students-body"></tbody>
    </table>
  </main>
  <script src="script.js"></script>
</body>
</html>
`,
    'frontend/style.css': `body { font-family: system-ui, sans-serif; background: #101115; color: #ededef; margin: 0; padding: 2rem 1rem; }
.container { max-width: 720px; margin: 0 auto; }
form { display: grid; gap: 0.75rem; background: #17181d; border: 1px solid #2a2b32; padding: 1.25rem; border-radius: 10px; margin: 1.25rem 0; }
input { padding: 0.65rem; border-radius: 6px; border: 1px solid #3b3c46; background: #111217; color: #ededef; font: inherit; }
button { padding: 0.75rem 1rem; border: 0; border-radius: 6px; background: #f3df62; color: #191a15; font-weight: 600; cursor: pointer; }
table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
th, td { text-align: left; padding: 0.65rem; border-bottom: 1px solid #2a2b32; }
`,
    'frontend/script.js': `const form = document.getElementById("student-form");
const statusEl = document.getElementById("status");
const tbody = document.getElementById("students-body");

async function loadStudents() {
  const res = await fetch("/api/students");
  const data = await res.json();
  tbody.innerHTML = "";
  for (const s of data.students || []) {
    const tr = document.createElement("tr");
    for (const val of [s.id, s.name, s.email, s.course]) {
      const td = document.createElement("td");
      td.textContent = String(val);
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  statusEl.textContent = "Saving...";
  const payload = {
    name: document.getElementById("name").value.trim(),
    email: document.getElementById("email").value.trim(),
    course: document.getElementById("course").value.trim(),
  };
  const res = await fetch("/api/students", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    statusEl.textContent = data.error || "Could not save student.";
    return;
  }
  statusEl.textContent = "Saved " + data.name + "!";
  form.reset();
  await loadStudents();
});

loadStudents();
`,
  }
}

export function packMysqlStarterZip(): Uint8Array {
  const root = 'js-lab-day20-21-mysql-starter'
  const files = buildMysqlStarterFiles()
  const entries: Record<string, Uint8Array> = {}
  for (const [rel, content] of Object.entries(files)) {
    entries[`${root}/${rel}`] = strToU8(content)
  }
  return zipSync(entries)
}
