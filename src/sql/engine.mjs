export const PRACTICE_DB_NAME = 'js_lab'
export const MAX_QUERY_CHARS = 8000
export const MAX_STATEMENTS_PER_RUN = 20
export const MAX_RESULT_ROWS = 500
export const MAX_DB_BYTES = 1024 * 1024 // 1 MiB isolated practice quota

export const INITIAL_SEED_SQL = `
CREATE TABLE students (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  course VARCHAR(50) NOT NULL
);

INSERT INTO students (name, email, course) VALUES
  ('Aisha', 'aisha@jslab.example', 'JavaScript'),
  ('Ravi', 'ravi@jslab.example', 'Python'),
  ('Nina', 'nina@jslab.example', 'JavaScript'),
  ('Sara', 'sara@jslab.example', 'Web Design');
`.trim()

export const SEED_EMAILS = [
  'aisha@jslab.example',
  'ravi@jslab.example',
  'nina@jslab.example',
  'sara@jslab.example',
]

/**
 * Splits a SQL script into individual statements while respecting single/double quotes,
 * backticks, and -- or /* *\/ comments.
 */
export function splitStatements(input) {
  const statements = []
  let current = ''
  let quote = null
  let inLineComment = false
  let inBlockComment = false

  for (let i = 0; i < input.length; i++) {
    const ch = input[i]
    const next = input[i + 1]

    if (inLineComment) {
      current += ch
      if (ch === '\n') inLineComment = false
      continue
    }
    if (inBlockComment) {
      current += ch
      if (ch === '*' && next === '/') {
        current += next
        i++
        inBlockComment = false
      }
      continue
    }
    if (quote) {
      current += ch
      if (ch === quote) {
        if (next === quote) {
          current += next
          i++
        } else {
          quote = null
        }
      }
      continue
    }
    if (ch === '-' && next === '-') {
      inLineComment = true
      current += ch + next
      i++
      continue
    }
    if (ch === '/' && next === '*') {
      inBlockComment = true
      current += ch + next
      i++
      continue
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch
      current += ch
      continue
    }
    if (ch === ';') {
      const trimmed = current.trim()
      if (stripComments(trimmed).trim().length > 0) statements.push(trimmed)
      current = ''
      continue
    }
    current += ch
  }

  const tail = current.trim()
  if (stripComments(tail).trim().length > 0) statements.push(tail)
  return statements
}

export function stripComments(sql) {
  let out = ''
  let quote = null
  let inLine = false
  let inBlock = false

  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i]
    const next = sql[i + 1]
    if (inLine) {
      if (ch === '\n') {
        inLine = false
        out += '\n'
      }
      continue
    }
    if (inBlock) {
      if (ch === '*' && next === '/') {
        inBlock = false
        i++
        out += ' '
      }
      continue
    }
    if (quote) {
      out += ch
      if (ch === quote) {
        if (next === quote) {
          out += next
          i++
        } else {
          quote = null
        }
      }
      continue
    }
    if (ch === '-' && next === '-') {
      inLine = true
      i++
      continue
    }
    if (ch === '/' && next === '*') {
      inBlock = true
      i++
      continue
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch
      out += ch
      continue
    }
    out += ch
  }
  return out
}

function stripStringsAndComments(sql) {
  const noComments = stripComments(sql)
  let out = ''
  let quote = null
  for (let i = 0; i < noComments.length; i++) {
    const ch = noComments[i]
    const next = noComments[i + 1]
    if (quote) {
      if (ch === quote) {
        if (next === quote) i++
        else quote = null
      }
      continue
    }
    if (ch === "'" || ch === '"') {
      quote = ch
      out += "''"
      continue
    }
    out += ch
  }
  return out
}

/**
 * Inspects SQL before execution without modifying or naively rewriting the user's query.
 * Detects:
 * - Size / statement count limits
 * - Blocked SQLite admin / filesystem operations
 * - MySQL-only commands (returns honest explanation + optional SQLite equivalent)
 * - Destructive operations (UPDATE/DELETE without WHERE, DROP TABLE) requiring confirmation
 */
export function analyzeSql(rawSql) {
  const sql = typeof rawSql === 'string' ? rawSql.trim() : ''
  if (!sql) {
    return { ok: false, kind: 'empty', message: 'Type a SQL query first, or click an example to insert one.' }
  }
  if (sql.length > MAX_QUERY_CHARS) {
    return {
      ok: false,
      kind: 'blocked',
      message: `Query is too long (${sql.length} characters). Keep practice queries under ${MAX_QUERY_CHARS} characters.`,
    }
  }

  const statements = splitStatements(sql)
  if (statements.length === 0) {
    return { ok: false, kind: 'empty', message: 'Only comments were found. Write a SQL statement to run.' }
  }
  if (statements.length > MAX_STATEMENTS_PER_RUN) {
    return {
      ok: false,
      kind: 'blocked',
      message: `Too many statements in one run (${statements.length}). Run up to ${MAX_STATEMENTS_PER_RUN} statements at a time.`,
    }
  }

  const destructiveWarnings = []

  for (const stmt of statements) {
    const clean = stripStringsAndComments(stmt).replace(/\s+/g, ' ').trim()
    const upper = clean.toUpperCase()

    // 1. Block SQLite administrative or filesystem commands
    if (/^(ATTACH|DETACH)\b/.test(upper) || /\bLOAD_EXTENSION\s*\(/.test(upper) || /\bVACUUM\s+INTO\b/.test(upper)) {
      return {
        ok: false,
        kind: 'blocked',
        message: 'Administrative and filesystem SQL commands (ATTACH, DETACH, LOAD_EXTENSION, VACUUM INTO) are disabled in the student practice sandbox.',
      }
    }
    if (/^PRAGMA\b/.test(upper) && !/^PRAGMA\s+TABLE_INFO\s*\(\s*[A-Za-z_][A-Za-z0-9_]*\s*\)$/.test(upper)) {
      return {
        ok: false,
        kind: 'blocked',
        message: 'Only read-only PRAGMA table_info(table_name) is allowed in this practice playground.',
      }
    }

    // 2. Honest MySQL vs SQLite guidance (never silently rewrite or fake output)
    if (/^SHOW\s+DATABASES\b/.test(upper)) {
      return {
        ok: false,
        kind: 'mysql_difference',
        command: 'SHOW DATABASES',
        message:
          'SHOW DATABASES is a MySQL Server command and is not supported by SQLite. In this browser SQLite playground you are already working inside your isolated js_lab practice database.',
        equivalentSql: "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%';",
        equivalentLabel: 'Inspect tables in SQLite instead',
      }
    }
    if (/^CREATE\s+DATABASE\b/.test(upper) || /^DROP\s+DATABASE\b/.test(upper)) {
      return {
        ok: false,
        kind: 'mysql_difference',
        command: upper.startsWith('DROP') ? 'DROP DATABASE' : 'CREATE DATABASE',
        message:
          'CREATE DATABASE / DROP DATABASE are MySQL Server commands. SQLite stores each database as a single file, so this playground already provides your ready-to-use js_lab database. Start directly with CREATE TABLE or SELECT.',
        equivalentSql: 'SELECT * FROM students;',
        equivalentLabel: 'Query the ready js_lab.students table',
      }
    }
    if (/^USE\s+[A-Za-z0-9_`]+/.test(upper)) {
      return {
        ok: false,
        kind: 'mysql_difference',
        command: 'USE database_name',
        message:
          'USE js_lab is a MySQL command for switching databases. In this SQLite browser playground, js_lab is already active — run your table queries directly.',
        equivalentSql: 'SELECT * FROM students;',
        equivalentLabel: 'Run SELECT * FROM students;',
      }
    }
    if (/^SHOW\s+TABLES\b/.test(upper)) {
      return {
        ok: false,
        kind: 'mysql_difference',
        command: 'SHOW TABLES',
        message:
          'SHOW TABLES is MySQL syntax. SQLite stores schema metadata in sqlite_master instead.',
        equivalentSql: "SELECT name AS table_name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name;",
        equivalentLabel: 'Insert SQLite equivalent for SHOW TABLES',
      }
    }
    const descMatch = clean.match(/^(?:DESCRIBE|DESC)\s+`?([A-Za-z_][A-Za-z0-9_]*)`?$/i)
    if (descMatch) {
      const tbl = descMatch[1]
      return {
        ok: false,
        kind: 'mysql_difference',
        command: `DESCRIBE ${tbl}`,
        message: `DESCRIBE ${tbl} is MySQL syntax. In SQLite, use PRAGMA table_info(${tbl}) to inspect column names, types, NOT NULL rules, and primary keys.`,
        equivalentSql: `PRAGMA table_info(${tbl});`,
        equivalentLabel: `Insert PRAGMA table_info(${tbl});`,
      }
    }
    if (/\bAUTO_INCREMENT\b/.test(upper)) {
      return {
        ok: false,
        kind: 'mysql_difference',
        command: 'AUTO_INCREMENT',
        message:
          'MySQL uses INT AUTO_INCREMENT PRIMARY KEY, while SQLite requires INTEGER PRIMARY KEY AUTOINCREMENT (no underscore, and INTEGER must be spelled out). This playground executes real SQLite without altering your SQL.',
        equivalentSql: `CREATE TABLE courses (\n  id INTEGER PRIMARY KEY AUTOINCREMENT,\n  title VARCHAR(100) NOT NULL,\n  level VARCHAR(40) NOT NULL\n);`,
        equivalentLabel: 'Insert SQLite CREATE TABLE example',
      }
    }

    // 3. Warn before destructive operations
    if (/^DELETE\s+FROM\b/.test(upper) && !/\bWHERE\b/.test(upper)) {
      destructiveWarnings.push('DELETE without a WHERE clause will remove EVERY row in that table.')
    }
    if (/^UPDATE\b/.test(upper) && !/\bWHERE\b/.test(upper)) {
      destructiveWarnings.push('UPDATE without a WHERE clause will modify EVERY row in that table.')
    }
    if (/^DROP\s+TABLE\b/.test(upper)) {
      destructiveWarnings.push('DROP TABLE permanently removes the entire table and all of its rows (until you click Reset Practice Database).')
    }
  }

  return {
    ok: true,
    statements,
    needsConfirmation: destructiveWarnings.length > 0,
    warnings: destructiveWarnings,
  }
}

export function explainSqlError(rawError, sql = '') {
  const msg = String(rawError?.message || rawError || 'SQL error')
  const lower = msg.toLowerCase()

  if (lower.includes('unique constraint failed')) {
    const col = msg.split(':').slice(1).join(':').trim()
    return {
      raw: msg,
      title: 'Duplicate value blocked by UNIQUE constraint',
      hint: col
        ? `A row with the same ${col} already exists. Choose a different email/value or update the existing row instead.`
        : 'Each value in a UNIQUE column (such as students.email) must be different.',
    }
  }
  if (lower.includes('not null constraint failed')) {
    const col = msg.split(':').slice(1).join(':').trim()
    return {
      raw: msg,
      title: 'Missing required value (NOT NULL)',
      hint: col
        ? `The column ${col} cannot be empty or NULL. Provide a value for it in your INSERT or UPDATE statement.`
        : 'Every NOT NULL column must receive a value.',
    }
  }
  if (lower.includes('no such table')) {
    return {
      raw: msg,
      title: 'Table not found',
      hint: 'Check the Database Panel on the left for the exact table name (for example: students). Table names must match spelling.',
    }
  }
  if (lower.includes('no such column')) {
    return {
      raw: msg,
      title: 'Column not found',
      hint: 'Check the columns listed in the Database Panel (students has: id, name, email, course). Also remember text values use single quotes like \'JavaScript\', not double quotes.',
    }
  }
  if (lower.includes('values for') && lower.includes('columns')) {
    return {
      raw: msg,
      title: 'Column count does not match VALUES count',
      hint: 'Make sure the number of values inside VALUES (...) matches the exact number of columns you listed after INSERT INTO table (...).',
    }
  }
  if (lower.includes('syntax error') || lower.includes('unrecognized token') || lower.includes('incomplete input')) {
    const multiHint =
      /\b(SELECT|INSERT|UPDATE|DELETE|CREATE)\b[\s\S]+\b(SELECT|INSERT|UPDATE|DELETE|CREATE)\b/i.test(stripComments(sql)) &&
      !sql.includes(';')
        ? ' It looks like you wrote multiple statements — separate each SQL statement with a semicolon (;).'
        : ''
    return {
      raw: msg,
      title: 'SQL syntax error',
      hint:
        'Check spelling of SQL keywords (SELECT, FROM, WHERE, INSERT INTO, VALUES), commas between columns, matching single quotes (\'...\'), and semicolons (;) between statements.' +
        multiHint,
    }
  }

  return {
    raw: msg,
    title: 'Query could not run',
    hint: 'Review the SQL message below and verify your table/column names in the Database Panel.',
  }
}

export function getTablesSnapshot(db) {
  const tables = []
  const stmt = db.prepare(
    "SELECT name, sql FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY CASE WHEN name = 'students' THEN 0 ELSE 1 END, name;",
  )
  try {
    while (stmt.step()) {
      const row = stmt.getAsObject()
      const name = String(row.name)
      const createSql = String(row.sql || '')

      const cols = []
      const info = db.prepare(`PRAGMA table_info("${name.replace(/"/g, '""')}")`)
      try {
        while (info.step()) {
          const c = info.getAsObject()
          const colName = String(c.name)
          const uniqueInDdl = new RegExp(`\\b${colName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b[^,\\n]*\\bUNIQUE\\b`, 'i').test(createSql)
          cols.push({
            name: colName,
            type: String(c.type || 'TEXT'),
            notNull: Number(c.notnull) === 1,
            primaryKey: Number(c.pk) > 0,
            unique: uniqueInDdl,
          })
        }
      } finally {
        info.free()
      }

      const countStmt = db.prepare(`SELECT COUNT(*) AS total FROM "${name.replace(/"/g, '""')}"`)
      let rowCount = 0
      try {
        if (countStmt.step()) rowCount = Number(countStmt.getAsObject().total || 0)
      } finally {
        countStmt.free()
      }

      const sampleRows = []
      const sampleStmt = db.prepare(`SELECT * FROM "${name.replace(/"/g, '""')}" LIMIT 20`)
      try {
        const sampleCols = sampleStmt.getColumnNames()
        while (sampleStmt.step()) {
          const vals = sampleStmt.get()
          const obj = {}
          for (let i = 0; i < sampleCols.length; i++) obj[sampleCols[i]] = vals[i]
          sampleRows.push(obj)
        }
      } finally {
        sampleStmt.free()
      }

      tables.push({ name, columns: cols, rowCount, sampleRows })
    }
  } finally {
    stmt.free()
  }
  return tables
}

export function getStudentsList(db) {
  try {
    const stmt = db.prepare('SELECT id, name, email, course FROM students ORDER BY id ASC LIMIT 100')
    const list = []
    try {
      while (stmt.step()) {
        const r = stmt.getAsObject()
        list.push({
          id: Number(r.id),
          name: String(r.name ?? ''),
          email: String(r.email ?? ''),
          course: String(r.course ?? ''),
        })
      }
    } finally {
      stmt.free()
    }
    return list
  } catch {
    return []
  }
}

/**
 * Executes a validated SQL string against a sql.js Database instance.
 */
export function executeSql(db, rawSql, options = {}) {
  const analysis = analyzeSql(rawSql)
  if (!analysis.ok) {
    return {
      ok: false,
      kind: analysis.kind,
      command: analysis.command,
      message: analysis.message,
      equivalentSql: analysis.equivalentSql,
      equivalentLabel: analysis.equivalentLabel,
      tables: getTablesSnapshot(db),
      students: getStudentsList(db),
    }
  }

  if (analysis.needsConfirmation && !options.allowDestructive) {
    return {
      ok: false,
      kind: 'confirm_required',
      message: analysis.warnings.join(' '),
      warnings: analysis.warnings,
      tables: getTablesSnapshot(db),
      students: getStudentsList(db),
    }
  }

  const results = []
  let mutated = false

  for (const statement of analysis.statements) {
    const verb = (stripComments(statement).trim().split(/\s+/)[0] || '').toUpperCase()
    try {
      const stmt = db.prepare(statement)
      try {
        const columns = stmt.getColumnNames()
        if (columns.length > 0) {
          const rows = []
          let truncated = false
          while (stmt.step()) {
            if (rows.length >= MAX_RESULT_ROWS) {
              truncated = true
              break
            }
            rows.push(stmt.get())
          }
          results.push({
            kind: 'rows',
            verb,
            sql: statement,
            columns,
            rows,
            rowCount: rows.length,
            truncated,
          })
        } else {
          stmt.step()
          const changes = db.getRowsModified()
          mutated = true
          const label =
            verb === 'INSERT'
              ? `INSERT succeeded — ${changes} ${changes === 1 ? 'row' : 'rows'} added.`
              : verb === 'UPDATE'
                ? `UPDATE succeeded — ${changes} ${changes === 1 ? 'row' : 'rows'} updated.`
                : verb === 'DELETE'
                  ? `DELETE succeeded — ${changes} ${changes === 1 ? 'row' : 'rows'} deleted.`
                  : verb === 'CREATE'
                    ? 'CREATE statement succeeded — database schema updated.'
                    : verb === 'DROP'
                      ? 'DROP statement succeeded — table removed.'
                      : verb === 'ALTER'
                        ? 'ALTER statement succeeded — table updated.'
                        : `${verb || 'SQL'} statement executed (${changes} ${changes === 1 ? 'row' : 'rows'} affected).`
          results.push({
            kind: 'mutation',
            verb,
            sql: statement,
            changes,
            message: label,
          })
        }
      } finally {
        stmt.free()
      }
    } catch (err) {
      const explained = explainSqlError(err, statement)
      return {
        ok: false,
        kind: 'sql_error',
        error: explained,
        failedStatement: statement,
        partialResults: results,
        mutated,
        tables: getTablesSnapshot(db),
        students: getStudentsList(db),
      }
    }
  }

  // Enforce isolated database storage quota after mutations
  if (mutated) {
    const exported = db.export()
    if (exported.byteLength > MAX_DB_BYTES) {
      return {
        ok: false,
        kind: 'quota_exceeded',
        message: 'Practice database size quota (1 MiB) exceeded. Click Reset Practice Database to restore a clean workspace.',
        mutated: true,
        tables: getTablesSnapshot(db),
        students: getStudentsList(db),
      }
    }
  }

  return {
    ok: true,
    results,
    mutated,
    tables: getTablesSnapshot(db),
    students: getStudentsList(db),
  }
}

export function insertPracticeStudent(db, { name, email, course }) {
  try {
    db.run('INSERT INTO students (name, email, course) VALUES (?, ?, ?)', [name, email, course])
    const students = getStudentsList(db)
    const inserted = students.find((s) => s.email.toLowerCase() === email.toLowerCase()) || students.at(-1)
    return {
      ok: true,
      student: inserted,
      tables: getTablesSnapshot(db),
      students,
    }
  } catch (err) {
    return {
      ok: false,
      error: explainSqlError(err),
      tables: getTablesSnapshot(db),
      students: getStudentsList(db),
    }
  }
}

export function createSeededDatabase(SQL) {
  const db = new SQL.Database()
  db.run('PRAGMA foreign_keys = ON;')
  db.run(INITIAL_SEED_SQL)
  return db
}
