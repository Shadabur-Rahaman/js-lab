import initSqlJs from 'sql.js/dist/sql-wasm-browser.js'
import {
  createSeededDatabase,
  executeSql,
  getStudentsList,
  getTablesSnapshot,
  insertPracticeStudent,
} from './engine.mjs'

let SQL = null
let db = null

function exportBytes() {
  return db ? db.export() : null
}

self.onmessage = async (event) => {
  const { id, type, payload } = event.data || {}
  const reply = (data) => self.postMessage({ id, ...data })

  try {
    if (type === 'init') {
      if (!SQL) {
        SQL = await initSqlJs({ wasmBinary: payload.wasmBinary })
      }
      if (db) {
        try {
          db.close()
        } catch {}
      }
      if (payload.savedBytes && payload.savedBytes.byteLength > 0) {
        try {
          db = new SQL.Database(new Uint8Array(payload.savedBytes))
          // Verify database is readable
          getTablesSnapshot(db)
        } catch {
          db = createSeededDatabase(SQL)
        }
      } else {
        db = createSeededDatabase(SQL)
      }
      reply({
        ok: true,
        tables: getTablesSnapshot(db),
        students: getStudentsList(db),
      })
      return
    }

    if (!SQL || !db) {
      reply({ ok: false, kind: 'not_ready', message: 'SQL engine is still initializing.' })
      return
    }

    if (type === 'exec') {
      const outcome = executeSql(db, payload.sql, { allowDestructive: !!payload.allowDestructive })
      const bytes = outcome.mutated ? exportBytes() : null
      reply({ ...outcome, savedBytes: bytes })
      return
    }

    if (type === 'insertStudent') {
      const outcome = insertPracticeStudent(db, payload)
      const bytes = outcome.ok ? exportBytes() : null
      reply({ ...outcome, savedBytes: bytes })
      return
    }

    if (type === 'reset') {
      try {
        db.close()
      } catch {}
      db = createSeededDatabase(SQL)
      const bytes = exportBytes()
      reply({
        ok: true,
        tables: getTablesSnapshot(db),
        students: getStudentsList(db),
        savedBytes: bytes,
      })
      return
    }

    if (type === 'snapshot') {
      reply({
        ok: true,
        tables: getTablesSnapshot(db),
        students: getStudentsList(db),
      })
      return
    }

    reply({ ok: false, kind: 'unknown', message: `Unknown worker message: ${type}` })
  } catch (err) {
    reply({ ok: false, kind: 'worker_error', message: String(err?.message || err || 'SQL worker error') })
  }
}
