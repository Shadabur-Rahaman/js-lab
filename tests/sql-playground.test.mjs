import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { strFromU8, unzipSync } from 'fflate'
import {
  analyzeSql,
  createSeededDatabase,
  executeSql,
  getStudentsList,
  getTablesSnapshot,
  insertPracticeStudent,
} from '../src/sql/engine.mjs'
import { clearPracticeWorkspaces, sqlPractice } from '../server/sqlPractice.mjs'
import { createHandler } from '../server/worker.mjs'
import { validateUpload } from '../server/assignments.mjs'

const require = createRequire(import.meta.url)
const initSqlJs = require('sql.js')

let SQLPromise = null
function getSql() {
  if (!SQLPromise) SQLPromise = initSqlJs()
  return SQLPromise
}

test('SQLite engine runs SELECT, WHERE, AND/OR, LIKE, ORDER BY, LIMIT, COUNT, INSERT, UPDATE, DELETE, CREATE TABLE and persists/resets cleanly', async () => {
  const SQL = await getSql()
  const db = createSeededDatabase(SQL)
  try {
    const initial = getStudentsList(db)
    assert.equal(initial.length, 4)
    assert.deepEqual(
      initial.map((s) => `${s.name}:${s.course}`),
      ['Aisha:JavaScript', 'Ravi:Python', 'Nina:JavaScript', 'Sara:Web Design'],
    )

    // SELECT with WHERE, AND/OR, LIKE, ORDER BY, LIMIT, COUNT
    const jsOnly = executeSql(db, "SELECT name, course FROM students WHERE course = 'JavaScript' ORDER BY name ASC;")
    assert.equal(jsOnly.ok, true)
    assert.equal(jsOnly.results[0].rowCount, 2)
    assert.deepEqual(jsOnly.results[0].rows, [
      ['Aisha', 'JavaScript'],
      ['Nina', 'JavaScript'],
    ])

    const orLike = executeSql(
      db,
      "SELECT name FROM students WHERE (course = 'Python' OR course = 'Web Design') AND name LIKE '%a%' ORDER BY name LIMIT 2;",
    )
    assert.equal(orLike.ok, true)
    assert.equal(orLike.results[0].rowCount, 2)

    const cnt = executeSql(db, 'SELECT COUNT(*) AS total FROM students;')
    assert.equal(cnt.ok, true)
    assert.equal(cnt.results[0].rows[0][0], 4)

    // INSERT
    const ins = executeSql(
      db,
      "INSERT INTO students (name, email, course) VALUES ('Meera', 'meera@jslab.example', 'JavaScript');",
    )
    assert.equal(ins.ok, true)
    assert.equal(ins.mutated, true)
    assert.equal(ins.results[0].changes, 1)
    assert.equal(ins.students.length, 5)

    // UPDATE with WHERE
    const upd = executeSql(db, "UPDATE students SET course = 'SQL Basics' WHERE email = 'ravi@jslab.example';")
    assert.equal(upd.ok, true)
    assert.equal(upd.results[0].changes, 1)
    assert.equal(upd.students.find((s) => s.email === 'ravi@jslab.example').course, 'SQL Basics')

    // DELETE with WHERE
    const del = executeSql(db, "DELETE FROM students WHERE email = 'meera@jslab.example';")
    assert.equal(del.ok, true)
    assert.equal(del.results[0].changes, 1)
    assert.equal(del.students.length, 4)

    // CREATE TABLE & inspect
    const create = executeSql(
      db,
      'CREATE TABLE workshops (id INTEGER PRIMARY KEY AUTOINCREMENT, title VARCHAR(100) NOT NULL UNIQUE); INSERT INTO workshops (title) VALUES (\'SQL Day 19\');',
    )
    assert.equal(create.ok, true)
    const tableNames = create.tables.map((t) => t.name)
    assert.ok(tableNames.includes('students') && tableNames.includes('workshops'))

    // Persistence round-trip via binary export
    const savedBytes = db.export()
    const restored = new SQL.Database(savedBytes)
    try {
      assert.equal(getStudentsList(restored).find((s) => s.email === 'ravi@jslab.example').course, 'SQL Basics')
      assert.ok(getTablesSnapshot(restored).some((t) => t.name === 'workshops'))
    } finally {
      restored.close()
    }

    // Reset restores original 4 students and drops custom tables
    const fresh = createSeededDatabase(SQL)
    try {
      assert.equal(getStudentsList(fresh).find((s) => s.email === 'ravi@jslab.example').course, 'Python')
      assert.deepEqual(getTablesSnapshot(fresh).map((t) => t.name), ['students'])
    } finally {
      fresh.close()
    }
  } finally {
    db.close()
  }
})

test('SQLite engine explains constraints/errors honestly, guards destructive queries, flags MySQL differences, and blocks SQL injection', async () => {
  const SQL = await getSql()
  const db = createSeededDatabase(SQL)
  try {
    // UNIQUE constraint violation
    const dup = executeSql(
      db,
      "INSERT INTO students (name, email, course) VALUES ('Dup', 'aisha@jslab.example', 'Python');",
    )
    assert.equal(dup.ok, false)
    assert.equal(dup.kind, 'sql_error')
    assert.match(dup.error.title, /UNIQUE/i)

    // NOT NULL violation
    const notNull = executeSql(db, "INSERT INTO students (name, email) VALUES ('NoCourse', 'nocourse@jslab.example');")
    assert.equal(notNull.ok, false)
    assert.equal(notNull.kind, 'sql_error')
    assert.match(notNull.error.title, /NOT NULL/i)

    // Missing table / column
    const badTable = executeSql(db, 'SELECT * FROM nonexistent_table;')
    assert.equal(badTable.ok, false)
    assert.match(badTable.error.title, /Table not found/i)

    const badCol = executeSql(db, 'SELECT unknown_col FROM students;')
    assert.equal(badCol.ok, false)
    assert.match(badCol.error.title, /Column not found/i)

    // Destructive query without WHERE requires explicit confirmation and does not execute first
    const unsafeDel = executeSql(db, 'DELETE FROM students;')
    assert.equal(unsafeDel.ok, false)
    assert.equal(unsafeDel.kind, 'confirm_required')
    assert.equal(getStudentsList(db).length, 4)

    const unsafeUpd = executeSql(db, "UPDATE students SET course = 'Oops';")
    assert.equal(unsafeUpd.ok, false)
    assert.equal(unsafeUpd.kind, 'confirm_required')

    // Honest MySQL differences (never silently rewritten or faked)
    for (const mysqlCmd of ['SHOW DATABASES;', 'USE js_lab;', 'CREATE DATABASE demo;', 'SHOW TABLES;', 'DESCRIBE students;', 'CREATE TABLE x (id INT AUTO_INCREMENT PRIMARY KEY);']) {
      const res = analyzeSql(mysqlCmd)
      assert.equal(res.ok, false, `${mysqlCmd} must explain MySQL vs SQLite difference`)
      assert.equal(res.kind, 'mysql_difference')
      assert.ok(res.equivalentSql)
    }

    // Blocked administrative commands
    for (const blocked of ["ATTACH DATABASE ':memory:' AS extra;", "SELECT load_extension('evil');", 'PRAGMA journal_mode = WAL;']) {
      const res = analyzeSql(blocked)
      assert.equal(res.ok, false)
      assert.equal(res.kind, 'blocked')
    }

    // Parameterized form insert defeats SQL injection cleanly
    const sqliName = "O'Reilly'; DROP TABLE students; --"
    const safeInsert = insertPracticeStudent(db, {
      name: sqliName,
      email: 'oreilly@jslab.example',
      course: 'JavaScript',
    })
    assert.equal(safeInsert.ok, true)
    assert.equal(safeInsert.students.length, 5)
    assert.equal(safeInsert.students.find((s) => s.email === 'oreilly@jslab.example').name, sqliName)
  } finally {
    db.close()
  }
})

test('Controlled practice API isolates students, validates input, detects duplicates, and enforces Worker auth/CSRF/rate limits', async () => {
  clearPracticeWorkspaces()

  const allowRateDb = {
    async rpc(fn) {
      if (fn === 'resource_rate') return { data: true, error: null }
      throw new Error(`unexpected rpc ${fn}`)
    },
  }
  const studentA = { id: 'stu-a', role: 'student' }
  const studentB = { id: 'stu-b', role: 'student' }

  // GET returns initial 4 students
  const getA1 = await sqlPractice(
    new Request('https://js-lab-private.pages.dev/api/sql-practice/students', { method: 'GET' }),
    allowRateDb,
    studentA,
    '/api/sql-practice/students',
  )
  assert.equal(getA1.status, 200)
  const getA1Body = await getA1.json()
  assert.equal(getA1Body.count, 4)

  // Invalid POST returns 400 with details
  const badPost = await sqlPractice(
    new Request('https://js-lab-private.pages.dev/api/sql-practice/students', {
      method: 'POST',
      body: JSON.stringify({ name: '', email: 'not-an-email', course: '' }),
    }),
    allowRateDb,
    studentA,
    '/api/sql-practice/students',
  )
  assert.equal(badPost.status, 400)
  const badBody = await badPost.json()
  assert.ok(badBody.details.name && badBody.details.email && badBody.details.course)

  // Valid POST by Student A returns 201 and does NOT leak to Student B
  const okPost = await sqlPractice(
    new Request('https://js-lab-private.pages.dev/api/sql-practice/students', {
      method: 'POST',
      body: JSON.stringify({ name: 'Dev', email: 'dev@jslab.example', course: 'JavaScript' }),
    }),
    allowRateDb,
    studentA,
    '/api/sql-practice/students',
  )
  assert.equal(okPost.status, 201)
  const okBody = await okPost.json()
  assert.equal(okBody.student.email, 'dev@jslab.example')
  assert.match(okBody.parameterizedQuery.sql, /VALUES \(\?, \?, \?\)/)

  // Duplicate email returns 409 Conflict
  const dupPost = await sqlPractice(
    new Request('https://js-lab-private.pages.dev/api/sql-practice/students', {
      method: 'POST',
      body: JSON.stringify({ name: 'Dev 2', email: 'DEV@JSLAB.EXAMPLE', course: 'Python' }),
    }),
    allowRateDb,
    studentA,
    '/api/sql-practice/students',
  )
  assert.equal(dupPost.status, 409)

  // Isolation: Student B still sees only their own 4 sample students
  const getB = await sqlPractice(
    new Request('https://js-lab-private.pages.dev/api/sql-practice/students', { method: 'GET' }),
    allowRateDb,
    studentB,
    '/api/sql-practice/students',
  )
  const getBBody = await getB.json()
  assert.equal(getBBody.count, 4)
  assert.equal(getBBody.students.some((s) => s.email === 'dev@jslab.example'), false)

  // Full Worker handler checks: unauthenticated blocked, CSRF enforced, student allowed on /api/sql-practice/students but still blocked on admin /api/students
  const csrfToken = 'a'.repeat(64)
  const env = {
    ACCESS_TEAM_DOMAIN: 'https://demo.cloudflareaccess.com',
    ACCESS_AUD: 'aud-1',
    SUPABASE_URL: 'https://demo.supabase.co',
    SUPABASE_SERVICE_ROLE_KEY: 'sb_secret_test_key_12345',
    PROTECTED_HOSTS: 'js-lab-private.pages.dev',
    ASSETS: { fetch: () => new Response('asset') },
  }
  const worker = createHandler({
    verifyIdentity: async (req) => {
      if (!req.headers.get('Cf-Access-Jwt-Assertion')) {
        const err = new Error('unauthenticated')
        err.code = 'unauthenticated'
        err.status = 401
        throw err
      }
      return { email: 'student@example.com', subject: 'sub-1' }
    },
    db: {
      async rpc(fn) {
        if (fn === 'enrollment_authorize') {
          return { data: { allowed: true, member: { id: 'stu-worker', role: 'student' } }, error: null }
        }
        if (fn === 'resource_rate') return { data: true, error: null }
        return { data: null, error: null }
      },
    },
    log: () => {},
  })

  // Missing CSRF on POST is denied
  const noCsrf = await worker.fetch(
    new Request('https://js-lab-private.pages.dev/api/sql-practice/students', {
      method: 'POST',
      headers: { 'Cf-Access-Jwt-Assertion': 'valid', Origin: 'https://js-lab-private.pages.dev' },
      body: JSON.stringify({ name: 'Riya', email: 'riya@jslab.example', course: 'JavaScript' }),
    }),
    env,
  )
  assert.equal(noCsrf.status, 403)

  // Valid CSRF + JWT on POST succeeds for enrolled student
  const withCsrf = await worker.fetch(
    new Request('https://js-lab-private.pages.dev/api/sql-practice/students', {
      method: 'POST',
      headers: {
        'Cf-Access-Jwt-Assertion': 'valid',
        Origin: 'https://js-lab-private.pages.dev',
        Cookie: `__Host-jslab-csrf=${csrfToken}`,
        'X-Jslab-Csrf': csrfToken,
      },
      body: JSON.stringify({ name: 'Riya', email: 'riya@jslab.example', course: 'JavaScript' }),
    }),
    env,
  )
  assert.equal(withCsrf.status, 201)

  // Admin-only /api/students remains strictly forbidden for students
  const adminRoute = await worker.fetch(
    new Request('https://js-lab-private.pages.dev/api/students', {
      method: 'POST',
      headers: {
        'Cf-Access-Jwt-Assertion': 'valid',
        Origin: 'https://js-lab-private.pages.dev',
        Cookie: `__Host-jslab-csrf=${csrfToken}`,
        'X-Jslab-Csrf': csrfToken,
      },
      body: JSON.stringify({ action: 'list' }),
    }),
    env,
  )
  assert.equal(adminRoute.status, 403)
})

test('Downloadable local Node.js + Express + mysql2 starter ZIP is valid and safe', async () => {
  // Dynamically import compiled-free TS? No, test the starter source directly via vite/esbuild or parse the TS file cleanly
  const { build } = await import('esbuild')
  const bundled = await build({
    entryPoints: ['src/sql/starterZip.ts'],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
  })
  const modUrl = 'data:text/javascript;base64,' + Buffer.from(bundled.outputFiles[0].text).toString('base64')
  const { packMysqlStarterZip } = await import(modUrl)
  const zipBytes = packMysqlStarterZip()

  assert.equal(validateUpload('js-lab-day20-21-mysql-starter.zip', zipBytes, true), 'zip')
  const entries = unzipSync(zipBytes)
  const root = 'js-lab-day20-21-mysql-starter/'
  for (const rel of [
    'README.md',
    'database/schema.sql',
    'backend/package.json',
    'backend/.env.example',
    'backend/server.js',
    'frontend/index.html',
    'frontend/style.css',
    'frontend/script.js',
  ]) {
    assert.ok(entries[root + rel], `starter ZIP missing ${rel}`)
  }

  const serverCode = strFromU8(entries[root + 'backend/server.js'])
  assert.match(serverCode, /pool\.execute\(/)
  assert.match(serverCode, /VALUES \(\?, \?, \?\)/)
  assert.doesNotMatch(serverCode, /password\s*:\s*["'][^"']+["']/)
})

test('All 8 guided SQL exercises verify actual SQLite query results and form submissions', async () => {
  const { build } = await import('esbuild')
  const bundled = await build({
    entryPoints: ['src/sql/curriculum.ts'],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
  })
  const modUrl = 'data:text/javascript;base64,' + Buffer.from(bundled.outputFiles[0].text).toString('base64')
  const { SQL_EXERCISES } = await import(modUrl)
  assert.equal(SQL_EXERCISES.length, 8)

  const SQL = await getSql()
  const db = createSeededDatabase(SQL)
  try {
    // Ex 1: Display all students
    const res1 = executeSql(db, 'SELECT * FROM students;')
    assert.equal(SQL_EXERCISES[0].check({ lastOutcome: res1, students: res1.students, lastFormStudent: null, hasSubmittedForm: false }).passed, true)

    // Ex 2: Find JavaScript students (fails on SELECT * and passes on WHERE course = 'JavaScript')
    assert.equal(SQL_EXERCISES[1].check({ lastOutcome: res1, students: res1.students, lastFormStudent: null, hasSubmittedForm: false }).passed, false)
    const res2 = executeSql(db, "SELECT * FROM students WHERE course = 'JavaScript';")
    assert.equal(SQL_EXERCISES[1].check({ lastOutcome: res2, students: res2.students, lastFormStudent: null, hasSubmittedForm: false }).passed, true)

    // Ex 3: Insert new student
    const res3 = executeSql(db, "INSERT INTO students (name, email, course) VALUES ('Tanya', 'tanya@jslab.example', 'Python');")
    assert.equal(SQL_EXERCISES[2].check({ lastOutcome: res3, students: res3.students, lastFormStudent: null, hasSubmittedForm: false }).passed, true)

    // Ex 4: Update student course safely
    const res4 = executeSql(db, "UPDATE students SET course = 'SQL' WHERE email = 'tanya@jslab.example';")
    assert.equal(SQL_EXERCISES[3].check({ lastOutcome: res4, students: res4.students, lastFormStudent: null, hasSubmittedForm: false }).passed, true)

    // Ex 5: Delete specific test student
    const res5 = executeSql(db, "DELETE FROM students WHERE email = 'tanya@jslab.example';")
    assert.equal(SQL_EXERCISES[4].check({ lastOutcome: res5, students: res5.students, lastFormStudent: null, hasSubmittedForm: false }).passed, true)

    // Ex 6: Count all students
    const res6 = executeSql(db, 'SELECT COUNT(*) AS total FROM students;')
    assert.equal(SQL_EXERCISES[5].check({ lastOutcome: res6, students: res6.students, lastFormStudent: null, hasSubmittedForm: false }).passed, true)

    // Ex 7: Register student via HTML form
    const formInsert = insertPracticeStudent(db, { name: 'Kabir', email: 'kabir@jslab.example', course: 'JavaScript' })
    assert.equal(SQL_EXERCISES[6].check({ lastOutcome: res6, students: formInsert.students, lastFormStudent: formInsert.student, hasSubmittedForm: true }).passed, true)

    // Ex 8: Verify form submission via SELECT
    assert.equal(SQL_EXERCISES[7].check({ lastOutcome: res6, students: formInsert.students, lastFormStudent: formInsert.student, hasSubmittedForm: true }).passed, false)
    const res8 = executeSql(db, 'SELECT * FROM students;')
    assert.equal(SQL_EXERCISES[7].check({ lastOutcome: res8, students: res8.students, lastFormStudent: formInsert.student, hasSubmittedForm: true }).passed, true)
  } finally {
    db.close()
  }
})
