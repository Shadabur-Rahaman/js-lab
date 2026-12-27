import { SEED_EMAILS } from './engine.mjs'
import type { PracticeStudent, SqlRunOutcome } from './client'

export type SqlSnippet = {
  id: string
  day: 19 | 20 | 21
  topic: string
  label: string
  description: string
  sql: string
  teacherOnly?: boolean
}

export type MysqlDifference = {
  mysql: string
  sqlite: string
  note: string
}

export type ExerciseCheckContext = {
  lastOutcome: SqlRunOutcome | null
  students: PracticeStudent[]
  lastFormStudent: PracticeStudent | null
  hasSubmittedForm: boolean
}

export type ExerciseCheckResult = {
  passed: boolean
  feedback: string
}

export type SqlExercise = {
  id: string
  number: number
  day: 19 | 20 | 21
  title: string
  task: string
  hint: string
  expected: string
  starterSql?: string
  usesForm?: boolean
  check: (ctx: ExerciseCheckContext) => ExerciseCheckResult
}

export const MYSQL_SQLITE_DIFFERENCES: MysqlDifference[] = [
  {
    mysql: 'CREATE DATABASE js_lab; USE js_lab;',
    sqlite: 'Already inside js_lab',
    note: 'MySQL Server manages multiple databases on one server. SQLite opens a single database directly, so js_lab is already active here.',
  },
  {
    mysql: 'SHOW DATABASES; / SHOW TABLES;',
    sqlite: "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%';",
    note: 'SQLite lists tables from its sqlite_master catalog table instead of SHOW commands.',
  },
  {
    mysql: 'DESCRIBE students;',
    sqlite: 'PRAGMA table_info(students);',
    note: 'Use PRAGMA table_info(table_name) in SQLite to view column names, types, NOT NULL rules, and primary keys.',
  },
  {
    mysql: 'id INT AUTO_INCREMENT PRIMARY KEY',
    sqlite: 'id INTEGER PRIMARY KEY AUTOINCREMENT',
    note: 'MySQL uses AUTO_INCREMENT with an underscore. SQLite requires INTEGER PRIMARY KEY AUTOINCREMENT.',
  },
]

export const DAY19_SNIPPETS: SqlSnippet[] = [
  {
    id: 'select-all',
    day: 19,
    topic: 'SELECT & CRUD Read',
    label: 'SELECT all students',
    description: 'Read every column and row from the students table.',
    sql: 'SELECT * FROM students;',
  },
  {
    id: 'select-cols',
    day: 19,
    topic: 'SELECT columns',
    label: 'Select name & course',
    description: 'Pick only specific columns instead of *.',
    sql: 'SELECT name, course FROM students;',
  },
  {
    id: 'where-course',
    day: 19,
    topic: 'WHERE filter',
    label: 'WHERE JavaScript',
    description: 'Filter rows that match a single condition.',
    sql: "SELECT * FROM students\nWHERE course = 'JavaScript';",
  },
  {
    id: 'and-or',
    day: 19,
    topic: 'AND / OR logic',
    label: 'WHERE with OR / AND',
    description: 'Combine two conditions with OR or AND.',
    sql: "SELECT name, course FROM students\nWHERE course = 'JavaScript' OR course = 'Python';",
  },
  {
    id: 'like-search',
    day: 19,
    topic: 'LIKE pattern',
    label: 'LIKE name starts with A',
    description: 'Match text patterns using % wildcard.',
    sql: "SELECT * FROM students\nWHERE name LIKE 'A%';",
  },
  {
    id: 'order-limit',
    day: 19,
    topic: 'ORDER BY & LIMIT',
    label: 'Sort A–Z, top 3',
    description: 'Sort rows alphabetically and limit how many rows return.',
    sql: 'SELECT id, name, course FROM students\nORDER BY name ASC\nLIMIT 3;',
  },
  {
    id: 'count-rows',
    day: 19,
    topic: 'COUNT aggregate',
    label: 'COUNT(*) students',
    description: 'Count total rows in the students table.',
    sql: 'SELECT COUNT(*) AS total_students FROM students;',
  },
  {
    id: 'insert-student',
    day: 19,
    topic: 'INSERT INTO (Create)',
    label: 'INSERT a new student',
    description: 'Add one new record (id fills automatically).',
    sql: "INSERT INTO students (name, email, course)\nVALUES ('Kabir', 'kabir@jslab.example', 'JavaScript');\n\nSELECT * FROM students;",
  },
  {
    id: 'update-student',
    day: 19,
    topic: 'UPDATE (Modify)',
    label: 'UPDATE a course safely',
    description: 'Always include WHERE so you only update the intended row.',
    sql: "UPDATE students\nSET course = 'Full-Stack JS'\nWHERE email = 'ravi@jslab.example';\n\nSELECT * FROM students;",
  },
  {
    id: 'delete-student',
    day: 19,
    topic: 'DELETE (Remove)',
    label: 'DELETE one test student',
    description: 'Remove only the matching row with WHERE.',
    sql: "DELETE FROM students\nWHERE email = 'kabir@jslab.example';\n\nSELECT * FROM students;",
  },
  {
    id: 'create-table',
    day: 19,
    topic: 'CREATE TABLE & constraints',
    label: 'CREATE TABLE courses',
    description: 'Practice defining a new table with PRIMARY KEY, NOT NULL, and UNIQUE.',
    sql: "CREATE TABLE IF NOT EXISTS courses (\n  id INTEGER PRIMARY KEY AUTOINCREMENT,\n  title VARCHAR(100) NOT NULL UNIQUE,\n  weeks INTEGER NOT NULL\n);\n\nINSERT OR IGNORE INTO courses (title, weeks) VALUES\n  ('JavaScript', 8),\n  ('Python', 6),\n  ('Web Design', 5);\n\nSELECT * FROM courses;",
  },
  {
    id: 'inspect-schema',
    day: 19,
    topic: 'Inspect columns (SQLite)',
    label: 'PRAGMA table_info',
    description: 'SQLite equivalent of MySQL DESCRIBE students.',
    sql: 'PRAGMA table_info(students);',
  },
]

export const TEACHER_CLASSROOM_DEMOS: SqlSnippet[] = [
  {
    id: 'demo-unique-error',
    day: 19,
    topic: 'Constraint demo',
    label: 'Demo: Duplicate email error',
    description: 'Shows how UNIQUE protects students.email from duplicate registrations.',
    sql: "INSERT INTO students (name, email, course)\nVALUES ('Duplicate Aisha', 'aisha@jslab.example', 'Python');",
    teacherOnly: true,
  },
  {
    id: 'demo-notnull-error',
    day: 19,
    topic: 'Constraint demo',
    label: 'Demo: NOT NULL error',
    description: 'Shows how NOT NULL blocks incomplete rows missing required columns.',
    sql: "INSERT INTO students (name, email)\nVALUES ('Missing Course', 'missing@jslab.example');",
    teacherOnly: true,
  },
  {
    id: 'demo-unsafe-delete',
    day: 19,
    topic: 'Safety demo',
    label: 'Demo: DELETE without WHERE warning',
    description: 'Triggers the destructive query warning before wiping a table.',
    sql: 'DELETE FROM students;',
    teacherOnly: true,
  },
  {
    id: 'demo-mysql-diff',
    day: 19,
    topic: 'MySQL vs SQLite demo',
    label: 'Demo: DESCRIBE students (MySQL syntax)',
    description: 'Demonstrates honest MySQL-vs-SQLite guidance without faking output.',
    sql: 'DESCRIBE students;',
    teacherOnly: true,
  },
  {
    id: 'demo-group-count',
    day: 19,
    topic: 'Aggregation demo',
    label: 'Demo: Count students per course',
    description: 'Shows COUNT(*) grouped by course.',
    sql: 'SELECT course, COUNT(*) AS enrolled\nFROM students\nGROUP BY course\nORDER BY enrolled DESC;',
    teacherOnly: true,
  },
]

export const DAY20_CONCEPTS = [
  {
    term: 'Node.js',
    role: 'Runs JavaScript on the server (outside the browser) so your backend can listen for HTTP requests and talk safely to MySQL.',
  },
  {
    term: 'Express',
    role: 'A minimal Node.js web framework that defines URL routes like GET /api/students and sends JSON responses cleanly.',
  },
  {
    term: 'mysql2',
    role: 'The Node.js driver that opens a connection pool to MySQL and executes SQL queries safely with placeholders (?).',
  },
  {
    term: 'API endpoint (GET /api/students)',
    role: 'A structured URL that runs SELECT * FROM students and returns JSON arrays instead of full HTML pages.',
  },
  {
    term: 'Why browsers never connect directly to MySQL',
    role: 'Anyone can view frontend JavaScript in DevTools. Putting MySQL host, username, or password in browser code would expose your entire database to every visitor.',
  },
]

export const DAY20_EXPRESS_GET_CODE = `// Local Node.js + Express + mysql2 backend (server.js)
require("dotenv").config();
const express = require("express");
const mysql = require("mysql2/promise");

const app = express();
const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || "js_lab",
});

// GET /api/students — runs SELECT and returns JSON
app.get("/api/students", async (req, res) => {
  try {
    const [rows] = await pool.execute(
      "SELECT id, name, email, course FROM students ORDER BY id ASC"
    );
    res.json({ students: rows });
  } catch (err) {
    res.status(500).json({ error: "Could not read students." });
  }
});

app.listen(3000, () => console.log("API ready on http://localhost:3000"));`

export const DAY21_EXPRESS_POST_CODE = `// Local Express POST + GET endpoints with parameterized SQL (server.js)
app.use(express.json());

app.post("/api/students", async (req, res) => {
  const name = String(req.body?.name || "").trim();
  const email = String(req.body?.email || "").trim().toLowerCase();
  const course = String(req.body?.course || "").trim();

  // Always validate on the server (never trust browser checks alone)
  if (!name || !email || !course || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Valid name, email, and course are required." });
  }

  try {
    // Parameterized SQL (?) prevents SQL injection
    const [result] = await pool.execute(
      "INSERT INTO students (name, email, course) VALUES (?, ?, ?)",
      [name, email, course]
    );
    res.status(201).json({ id: result.insertId, name, email, course });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "Email already exists." });
    }
    res.status(500).json({ error: "Could not save student." });
  }
});`

export const DAY21_FRONTEND_FETCH_CODE = `// Browser JavaScript sending form data via fetch() POST, then refreshing with GET
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const payload = {
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    course: courseInput.value.trim(),
  };

  const res = await fetch("/api/students", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) return showError(data.error);

  // Refresh displayed student list using GET
  const listRes = await fetch("/api/students");
  const { students } = await listRes.json();
  renderStudentTable(students);
});`

function getLastRowResult(outcome: SqlRunOutcome | null) {
  if (!outcome || !outcome.ok || !outcome.results) return null
  for (let i = outcome.results.length - 1; i >= 0; i--) {
    if (outcome.results[i].kind === 'rows') return outcome.results[i]
  }
  return null
}

function getMutationVerb(outcome: SqlRunOutcome | null, verb: string) {
  if (!outcome || !outcome.ok || !outcome.results) return null
  return outcome.results.find((r) => r.kind === 'mutation' && r.verb === verb) || null
}

export const SQL_EXERCISES: SqlExercise[] = [
  {
    id: 'ex-1',
    number: 1,
    day: 19,
    title: 'Display all students',
    task: 'Write a SELECT query that returns every column and every row from the students table.',
    hint: 'Use SELECT * FROM students; to read all columns and rows.',
    expected: 'A result table showing id, name, email, and course for all current students.',
    starterSql: '-- Exercise 1: Display all students\nSELECT ',
    check: ({ lastOutcome, students }) => {
      const res = getLastRowResult(lastOutcome)
      if (!res || res.kind !== 'rows') {
        return { passed: false, feedback: 'Run a SELECT query first so we can inspect your output table.' }
      }
      const cols = res.columns.map((c) => c.toLowerCase())
      const hasAllCols = ['id', 'name', 'email', 'course'].every((c) => cols.includes(c))
      if (!hasAllCols) {
        return { passed: false, feedback: 'Include id, name, email, and course (or use SELECT *).' }
      }
      if (res.rowCount !== students.length) {
        return {
          passed: false,
          feedback: `Your query returned ${res.rowCount} rows, but the students table currently has ${students.length} rows. Remove any WHERE or LIMIT filter.`,
        }
      }
      return { passed: true, feedback: `Verified! Returned all ${res.rowCount} student rows with all 4 columns.` }
    },
  },
  {
    id: 'ex-2',
    number: 2,
    day: 19,
    title: 'Find students enrolled in JavaScript',
    task: 'Filter the students table so only rows where course is JavaScript are returned.',
    hint: "Use WHERE course = 'JavaScript'; (text values go inside single quotes).",
    expected: 'Only students whose course is JavaScript (such as Aisha and Nina).',
    starterSql: "-- Exercise 2: Find JavaScript students\nSELECT * FROM students\nWHERE ",
    check: ({ lastOutcome, students }) => {
      const res = getLastRowResult(lastOutcome)
      if (!res || res.kind !== 'rows') {
        return { passed: false, feedback: 'Run a SELECT ... WHERE query first.' }
      }
      const jsStudents = students.filter((s) => s.course.toLowerCase() === 'javascript')
      if (jsStudents.length === 0) {
        return { passed: false, feedback: 'No JavaScript students exist right now. Click Reset Practice Database and try again.' }
      }
      const courseIdx = res.columns.findIndex((c) => c.toLowerCase() === 'course')
      const nameIdx = res.columns.findIndex((c) => c.toLowerCase() === 'name')
      if (res.rowCount !== jsStudents.length) {
        return {
          passed: false,
          feedback: `Expected ${jsStudents.length} JavaScript student(s), but your query returned ${res.rowCount} row(s).`,
        }
      }
      if (courseIdx >= 0) {
        const allJs = res.rows.every((r) => String(r[courseIdx] ?? '').toLowerCase() === 'javascript')
        if (!allJs) return { passed: false, feedback: 'Some returned rows are not in the JavaScript course.' }
      } else if (nameIdx >= 0) {
        const returnedNames = new Set(res.rows.map((r) => String(r[nameIdx] ?? '').toLowerCase()))
        const allMatch = jsStudents.every((s) => returnedNames.has(s.name.toLowerCase()))
        if (!allMatch) return { passed: false, feedback: 'The returned names do not match the students enrolled in JavaScript.' }
      }
      return { passed: true, feedback: `Verified! Your WHERE filter returned the exact ${jsStudents.length} JavaScript student(s).` }
    },
  },
  {
    id: 'ex-3',
    number: 3,
    day: 19,
    title: 'Insert a new student',
    task: 'Insert one new student with a unique email into the students table using INSERT INTO.',
    hint: "INSERT INTO students (name, email, course) VALUES ('Meera', 'meera@jslab.example', 'JavaScript');",
    expected: 'A new row added to students (row count increases and the new email appears in the table).',
    starterSql: "-- Exercise 3: Insert a new student\nINSERT INTO students (name, email, course)\nVALUES ('', '', '');",
    check: ({ lastOutcome, students }) => {
      const ins = getMutationVerb(lastOutcome, 'INSERT')
      const extra = students.filter((s) => !SEED_EMAILS.includes(s.email.toLowerCase()))
      if (extra.length === 0) {
        return { passed: false, feedback: 'No new student has been inserted yet. Run an INSERT INTO students (...) VALUES (...); query.' }
      }
      if (!ins) {
        return {
          passed: true,
          feedback: `Verified! Found ${extra.length} newly inserted student record(s) in students (${extra[extra.length - 1].name}).`,
        }
      }
      return { passed: true, feedback: `Verified! INSERT succeeded and ${extra[extra.length - 1].name} is now stored in students.` }
    },
  },
  {
    id: 'ex-4',
    number: 4,
    day: 19,
    title: "Update a student's course",
    task: "Use UPDATE ... SET course = ... WHERE ... to change one student's course safely.",
    hint: "Example: UPDATE students SET course = 'SQL Basics' WHERE email = 'ravi@jslab.example';",
    expected: 'At least one student row updated cleanly with a WHERE condition.',
    starterSql: "-- Exercise 4: Update one student's course safely\nUPDATE students\nSET course = ''\nWHERE email = '';",
    check: ({ lastOutcome }) => {
      const upd = getMutationVerb(lastOutcome, 'UPDATE')
      if (!upd || upd.kind !== 'mutation') {
        return { passed: false, feedback: 'Run an UPDATE students SET course = ... WHERE ...; query first.' }
      }
      if (upd.changes < 1) {
        return { passed: false, feedback: 'Your UPDATE matched 0 rows. Check the email or id in your WHERE clause.' }
      }
      if (!/\bWHERE\b/i.test(upd.sql)) {
        return { passed: false, feedback: 'Include a WHERE clause so you only update the specific student.' }
      }
      return { passed: true, feedback: `Verified! Updated ${upd.changes} student row(s) safely using WHERE.` }
    },
  },
  {
    id: 'ex-5',
    number: 5,
    day: 19,
    title: 'Delete a specific test student',
    task: 'Use DELETE FROM students WHERE ... to remove one specific test student without emptying the table.',
    hint: "Delete the student you added in Exercise 3 (or another test row) using WHERE email = '...' or WHERE id = ...",
    expected: '1 specific row deleted while the remaining students stay intact.',
    starterSql: "-- Exercise 5: Delete one specific test student\nDELETE FROM students\nWHERE email = '';",
    check: ({ lastOutcome, students }) => {
      const del = getMutationVerb(lastOutcome, 'DELETE')
      if (!del || del.kind !== 'mutation') {
        return { passed: false, feedback: 'Run a DELETE FROM students WHERE ...; query first.' }
      }
      if (del.changes < 1) {
        return { passed: false, feedback: 'Your DELETE matched 0 rows. Check the email or id in your WHERE clause.' }
      }
      if (!/\bWHERE\b/i.test(del.sql)) {
        return { passed: false, feedback: 'Always use a WHERE clause so you delete only the intended test student.' }
      }
      if (students.length === 0) {
        return { passed: false, feedback: 'All students were deleted. Reset the database and delete only one specific row.' }
      }
      return { passed: true, feedback: `Verified! Deleted ${del.changes} test student row(s) while keeping ${students.length} student(s) safe.` }
    },
  },
  {
    id: 'ex-6',
    number: 6,
    day: 19,
    title: 'Count all students',
    task: 'Write a SELECT query using COUNT(*) to display how many students are currently in the students table.',
    hint: 'Use SELECT COUNT(*) AS total_students FROM students;',
    expected: 'A single-row result containing the exact current number of students.',
    starterSql: '-- Exercise 6: Count all students\nSELECT COUNT(*) ',
    check: ({ lastOutcome, students }) => {
      const res = getLastRowResult(lastOutcome)
      if (!res || res.kind !== 'rows') {
        return { passed: false, feedback: 'Run a SELECT COUNT(*) FROM students; query first.' }
      }
      if (res.rowCount !== 1 || res.rows[0].length < 1) {
        return { passed: false, feedback: 'Expected a single summary row from COUNT(*).' }
      }
      const val = Number(res.rows[0][0])
      if (val !== students.length) {
        return { passed: false, feedback: `Expected count ${students.length}, but your query returned ${res.rows[0][0]}.` }
      }
      return { passed: true, feedback: `Verified! COUNT(*) returned ${val}, matching the exact students table row count.` }
    },
  },
  {
    id: 'ex-7',
    number: 7,
    day: 21,
    title: 'Register a student through the HTML form',
    task: 'Open the Day 21 tab below, fill in Name, Email, and Course, and click Save Student to submit via fetch POST.',
    hint: 'Enter a brand-new email (not already in students), then click Save Student.',
    expected: 'HTTP 201 success response, new row inserted into students, and refreshed student list via GET.',
    usesForm: true,
    check: ({ hasSubmittedForm, lastFormStudent, students }) => {
      if (!hasSubmittedForm || !lastFormStudent) {
        return { passed: false, feedback: 'Open the Day 21 · HTML Form + MySQL tab and submit a new student using Save Student.' }
      }
      const exists = students.some((s) => s.email.toLowerCase() === lastFormStudent.email.toLowerCase())
      if (!exists) {
        return { passed: false, feedback: `The student ${lastFormStudent.email} is no longer in the students table. Submit a new student through the Day 21 form.` }
      }
      return { passed: true, feedback: `Verified! ${lastFormStudent.name} (${lastFormStudent.email}) was submitted via the HTML form and saved to students.` }
    },
  },
  {
    id: 'ex-8',
    number: 8,
    day: 21,
    title: 'Verify the form submission using SELECT',
    task: 'Run SELECT * FROM students; (or filter by the email you submitted in Exercise 7) in the SQL Editor to confirm your form record is in the database.',
    hint: 'Run SELECT * FROM students; in the SQL Editor after completing Exercise 7.',
    expected: 'The SQL result table includes the exact student you submitted through the Day 21 HTML form.',
    starterSql: '-- Exercise 8: Verify your Day 21 form submission in SQL\nSELECT * FROM students;',
    check: ({ lastOutcome, lastFormStudent }) => {
      if (!lastFormStudent) {
        return { passed: false, feedback: 'Complete Exercise 7 first by submitting a student through the Day 21 HTML form.' }
      }
      const res = getLastRowResult(lastOutcome)
      if (!res || res.kind !== 'rows') {
        return { passed: false, feedback: 'Run SELECT * FROM students; in the SQL Editor to inspect the table.' }
      }
      const targetEmail = lastFormStudent.email.toLowerCase()
      const found = res.rows.some((row) => row.some((cell) => String(cell ?? '').toLowerCase() === targetEmail))
      if (!found) {
        return {
          passed: false,
          feedback: `Your SELECT result did not include ${lastFormStudent.email}. Run SELECT * FROM students; to verify it.`,
        }
      }
      return {
        passed: true,
        feedback: `Verified! Your SELECT query confirmed ${lastFormStudent.name} (${lastFormStudent.email}) is saved in the shared students table.`,
      }
    },
  },
]
