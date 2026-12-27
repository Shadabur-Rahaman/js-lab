import sqlWorkerSource from 'virtual:sql-worker-source'
import { privateAccess, privateApi, uploadHeaders } from '../access/session'
import { protectedJson } from '../access/http.mjs'

export type TableColumn = {
  name: string
  type: string
  notNull: boolean
  primaryKey: boolean
  unique: boolean
}

export type TableInfo = {
  name: string
  columns: TableColumn[]
  rowCount: number
  sampleRows: Record<string, unknown>[]
}

export type PracticeStudent = {
  id: number
  name: string
  email: string
  course: string
}

export type SqlResultSet =
  | {
      kind: 'rows'
      verb: string
      sql: string
      columns: string[]
      rows: unknown[][]
      rowCount: number
      truncated: boolean
    }
  | {
      kind: 'mutation'
      verb: string
      sql: string
      changes: number
      message: string
    }

export type SqlRunOutcome = {
  ok: boolean
  kind?: string
  command?: string
  message?: string
  equivalentSql?: string
  equivalentLabel?: string
  warnings?: string[]
  error?: { raw: string; title: string; hint: string }
  failedStatement?: string
  results?: SqlResultSet[]
  partialResults?: SqlResultSet[]
  mutated?: boolean
  tables: TableInfo[]
  students: PracticeStudent[]
  elapsedMs?: number
}

export type ApiStudentsResponse = {
  ok: boolean
  mode: string
  database: string
  table: string
  count: number
  students: PracticeStudent[]
}

export type ApiCreateStudentResponse = {
  ok: boolean
  mode?: string
  student?: PracticeStudent
  parameterizedQuery?: { sql: string; params: string[] }
  message?: string
  error?: string
  code?: string
  details?: Record<string, string>
}

const QUERY_TIMEOUT_MS = 2000
const MAX_PERSIST_BYTES = 512 * 1024 // 512 KiB localStorage cap
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function storageKey(memberId: string) {
  return `jslab.sql.practice.v1:${memberId || 'local'}`
}

function bytesToBase64(bytes: Uint8Array): string {
  let bin = ''
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return btoa(bin)
}

function base64ToBytes(b64: string): Uint8Array | null {
  try {
    const bin = atob(b64)
    const out = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
    return out
  } catch {
    return null
  }
}

let cachedWasmBinary: ArrayBuffer | null = null
let workerBlobUrl: string | null = null

async function loadWasmBinary(): Promise<ArrayBuffer> {
  if (cachedWasmBinary) return cachedWasmBinary
  const url = new URL('sql-assets/sql-wasm-browser.wasm', window.location.href)
  const res = await fetch(url, { credentials: 'same-origin', cache: 'no-store' })
  if (!res.ok) throw new Error(`Unable to load SQLite WebAssembly engine (HTTP ${res.status}).`)
  cachedWasmBinary = await res.arrayBuffer()
  return cachedWasmBinary
}

function getWorkerUrl(): string {
  if (!workerBlobUrl) {
    workerBlobUrl = URL.createObjectURL(new Blob([sqlWorkerSource], { type: 'text/javascript' }))
  }
  return workerBlobUrl
}

export class SqlPlaygroundClient {
  private memberId: string
  private worker: Worker | null = null
  private seq = 0
  private pending = new Map<number, { resolve: (v: any) => void; reject: (e: Error) => void; timer: number }>()
  private persistWarning = ''

  constructor(memberId: string) {
    this.memberId = memberId || 'local'
  }

  get storageNotice() {
    return this.persistWarning
  }

  private readSavedBytes(): Uint8Array | null {
    try {
      const raw = localStorage.getItem(storageKey(this.memberId))
      if (!raw) return null
      return base64ToBytes(raw)
    } catch {
      return null
    }
  }

  private writeSavedBytes(bytes: Uint8Array | null | undefined) {
    if (!bytes) return
    if (bytes.byteLength > MAX_PERSIST_BYTES) {
      this.persistWarning = 'Practice database grew past 512 KB browser storage cap; changes work for this session but may not persist on reload.'
      return
    }
    try {
      localStorage.setItem(storageKey(this.memberId), bytesToBase64(bytes))
      this.persistWarning = ''
    } catch {
      this.persistWarning = 'Browser storage is full or restricted; your practice tables stay active until reload.'
    }
  }

  private clearSavedBytes() {
    try {
      localStorage.removeItem(storageKey(this.memberId))
      this.persistWarning = ''
    } catch {}
  }

  private spawnWorker() {
    this.disposeWorker()
    const w = new Worker(getWorkerUrl())
    w.onmessage = (e) => {
      const data = e.data || {}
      const req = this.pending.get(data.id)
      if (!req) return
      window.clearTimeout(req.timer)
      this.pending.delete(data.id)
      req.resolve(data)
    }
    w.onerror = (err) => {
      for (const [, req] of this.pending) {
        window.clearTimeout(req.timer)
        req.reject(new Error(err.message || 'SQL worker crashed'))
      }
      this.pending.clear()
    }
    this.worker = w
  }

  private disposeWorker() {
    if (this.worker) {
      this.worker.terminate()
      this.worker = null
    }
    for (const [, req] of this.pending) {
      window.clearTimeout(req.timer)
      req.reject(new Error('SQL worker reset'))
    }
    this.pending.clear()
  }

  private call(type: string, payload: unknown, timeoutMs = QUERY_TIMEOUT_MS): Promise<any> {
    return new Promise((resolve, reject) => {
      if (!this.worker) {
        reject(new Error('SQL worker is not running'))
        return
      }
      const id = ++this.seq
      const timer = window.setTimeout(() => {
        this.pending.delete(id)
        this.disposeWorker()
        reject(new Error('TIMEOUT'))
      }, timeoutMs)
      this.pending.set(id, { resolve, reject, timer })
      this.worker.postMessage({ id, type, payload })
    })
  }

  async init(): Promise<{ tables: TableInfo[]; students: PracticeStudent[] }> {
    const wasmBinary = await loadWasmBinary()
    this.spawnWorker()
    const savedBytes = this.readSavedBytes()
    const res = await this.call('init', { wasmBinary: wasmBinary.slice(0), savedBytes }, 10000)
    if (!res.ok) throw new Error(res.message || 'Unable to initialize SQLite engine.')
    if (res.students) {
      this.syncStudentsToServer(res.students).catch(() => {})
    }
    return { tables: res.tables || [], students: res.students || [] }
  }

  async runQuery(sql: string, allowDestructive = false): Promise<SqlRunOutcome> {
    const started = performance.now()
    try {
      const res = await this.call('exec', { sql, allowDestructive }, QUERY_TIMEOUT_MS)
      if (res.savedBytes) this.writeSavedBytes(res.savedBytes)
      if (res.mutated && Array.isArray(res.students)) {
        this.syncStudentsToServer(res.students).catch(() => {})
      }
      return { ...res, elapsedMs: Math.round(performance.now() - started) }
    } catch (err: any) {
      if (err?.message === 'TIMEOUT') {
        // Recover cleanly from infinite recursive CTE or runaway query
        const recovered = await this.init()
        return {
          ok: false,
          kind: 'timeout',
          message: `Query exceeded the ${QUERY_TIMEOUT_MS / 1000}-second execution limit and was stopped safely. Your last saved database state has been restored.`,
          tables: recovered.tables,
          students: recovered.students,
          elapsedMs: QUERY_TIMEOUT_MS,
        }
      }
      throw err
    }
  }

  async insertStudentLocally(student: { name: string; email: string; course: string }) {
    const res = await this.call('insertStudent', student, QUERY_TIMEOUT_MS)
    if (res.savedBytes) this.writeSavedBytes(res.savedBytes)
    return res as { ok: boolean; student?: PracticeStudent; error?: { raw: string; title: string; hint: string }; tables: TableInfo[]; students: PracticeStudent[] }
  }

  async reset(): Promise<{ tables: TableInfo[]; students: PracticeStudent[] }> {
    this.clearSavedBytes()
    if (!this.worker) return this.init()
    const res = await this.call('reset', {}, 5000)
    if (res.savedBytes) this.writeSavedBytes(res.savedBytes)
    await this.syncStudentsToServer(res.students || [], true).catch(() => {})
    return { tables: res.tables || [], students: res.students || [] }
  }

  async snapshot(): Promise<{ tables: TableInfo[]; students: PracticeStudent[] }> {
    if (!this.worker) return this.init()
    const res = await this.call('snapshot', {}, 5000)
    return { tables: res.tables || [], students: res.students || [] }
  }

  dispose() {
    this.disposeWorker()
  }

  /**
   * Syncs the student's current SQLite students rows with the controlled server endpoint
   * so GET /api/sql-practice/students always mirrors the exact live SQLite dataset.
   */
  async syncStudentsToServer(students: PracticeStudent[], reset = false) {
    if (!privateAccess) return
    await privateApi('/api/sql-practice/sync', reset ? { reset: true } : { students })
  }

  /**
   * Executes a real GET request to the controlled practice endpoint (or local educational fallback in dev).
   */
  async fetchStudentsApi(currentStudents: PracticeStudent[]): Promise<{ status: number; endpoint: string; body: ApiStudentsResponse }> {
    if (privateAccess) {
      await this.syncStudentsToServer(currentStudents)
      const res = await fetch('/api/sql-practice/students', {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
        signal: AbortSignal.timeout(15000),
      })
      const body = (await protectedJson(res, () => window.dispatchEvent(new Event('jslab-access-check')))) as ApiStudentsResponse
      return { status: res.status, endpoint: 'GET /api/sql-practice/students', body }
    }

    // Local Vite dev fallback (no Cloudflare Worker running locally)
    return {
      status: 200,
      endpoint: 'GET /api/sql-practice/students (local dev mode)',
      body: {
        ok: true,
        mode: 'local-dev-adapter',
        database: 'js_lab',
        table: 'students',
        count: currentStudents.length,
        students: currentStudents,
      },
    }
  }

  /**
   * Day 21 workflow:
   * 1. Sends real fetch POST to /api/sql-practice/students for server-side validation & rate/quota checks.
   * 2. Inserts validated student via parameterized SQLite query into the student's isolated students table.
   * 3. Refreshes list through a real GET request.
   */
  async submitStudentForm(
    input: { name: string; email: string; course: string },
    currentStudents: PracticeStudent[],
  ): Promise<{
    ok: boolean
    postStatus: number
    postBody: ApiCreateStudentResponse
    getResponse?: { status: number; endpoint: string; body: ApiStudentsResponse }
    tables?: TableInfo[]
    students?: PracticeStudent[]
  }> {
    let postStatus = 201
    let postBody: ApiCreateStudentResponse

    if (privateAccess) {
      const res = await fetch('/api/sql-practice/students', {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        headers: {
          'Content-Type': 'application/json',
          ...uploadHeaders(),
        },
        body: JSON.stringify({ ...input, currentStudents }),
        signal: AbortSignal.timeout(15000),
      })
      postStatus = res.status
      const contentType = res.headers.get('content-type') || ''
      if (contentType.includes('text/html')) {
        window.dispatchEvent(new Event('jslab-access-check'))
        return {
          ok: false,
          postStatus: 401,
          postBody: { ok: false, error: 'Your session expired. Sign in again to continue.' },
        }
      }
      try {
        postBody = (await res.json()) as ApiCreateStudentResponse
      } catch {
        postBody = { ok: false, error: `Practice API returned HTTP ${res.status}.` }
      }
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          window.dispatchEvent(new Event('jslab-access-check'))
        }
        return { ok: false, postStatus, postBody }
      }
    } else {
      const name = input.name.trim()
      const email = input.email.trim().toLowerCase()
      const course = input.course.trim()
      const details: Record<string, string> = {}
      if (!name) details.name = 'Please enter the student name.'
      if (!email || !EMAIL_RE.test(email)) details.email = 'Enter a valid email address like meera@jslab.example.'
      if (!course) details.course = 'Please enter or select a course.'
      if (Object.keys(details).length > 0) {
        return { ok: false, postStatus: 400, postBody: { ok: false, error: 'Please fix the highlighted fields.', details } }
      }
      if (currentStudents.some((s) => s.email.toLowerCase() === email)) {
        return {
          ok: false,
          postStatus: 409,
          postBody: {
            ok: false,
            code: 'duplicate_email',
            error: 'A student with this email already exists in your practice table (UNIQUE constraint on email).',
            details: { email: 'Use a different email address — each student email must be unique.' },
          },
        }
      }
      postBody = {
        ok: true,
        mode: 'local-dev-adapter',
        student: { id: currentStudents.reduce((m, r) => Math.max(m, r.id), 0) + 1, name, email, course },
        parameterizedQuery: { sql: 'INSERT INTO students (name, email, course) VALUES (?, ?, ?)', params: [name, email, course] },
        message: `${name} was validated and saved to your students table.`,
      }
    }

    if (!postBody.ok || !postBody.student) {
      return { ok: false, postStatus: 400, postBody }
    }

    // Insert the server-validated student into the exact same SQLite practice table using parameterized SQL
    const inserted = await this.insertStudentLocally({
      name: postBody.student.name,
      email: postBody.student.email,
      course: postBody.student.course,
    })
    if (!inserted.ok) {
      return {
        ok: false,
        postStatus: 409,
        postBody: {
          ok: false,
          error: inserted.error?.title || 'Could not insert student into SQLite table.',
          details: inserted.error?.hint ? { email: inserted.error.hint } : undefined,
        },
        tables: inserted.tables,
        students: inserted.students,
      }
    }

    // Refresh via real GET request
    const getResponse = await this.fetchStudentsApi(inserted.students)
    return {
      ok: true,
      postStatus,
      postBody: { ...postBody, student: inserted.student || postBody.student },
      getResponse,
      tables: inserted.tables,
      students: inserted.students,
    }
  }
}
