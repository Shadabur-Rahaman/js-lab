import { AccessError, jsonBody } from './access.mjs'

export const INITIAL_PRACTICE_STUDENTS = Object.freeze([
  Object.freeze({ id: 1, name: 'Aisha', email: 'aisha@jslab.example', course: 'JavaScript' }),
  Object.freeze({ id: 2, name: 'Ravi', email: 'ravi@jslab.example', course: 'Python' }),
  Object.freeze({ id: 3, name: 'Nina', email: 'nina@jslab.example', course: 'JavaScript' }),
  Object.freeze({ id: 4, name: 'Sara', email: 'sara@jslab.example', course: 'Web Design' }),
])

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const CTRL_RE = /[\u0000-\u001f\u007f]/
const MAX_PRACTICE_ROWS = 100
const MAX_WORKSPACES_IN_MEMORY = 200

// Isolate-scoped per-member cache so each enrolled member sees only their own practice rows.
// The authoritative student SQLite database persists in the student's browser (keyed by member.id)
// and syncs cleanly with this controlled practice endpoint on form submit and SQL mutations.
const workspaces = new Map()

function cloneDefaults() {
  return INITIAL_PRACTICE_STUDENTS.map((row) => ({ ...row }))
}

function getWorkspace(memberId) {
  if (!workspaces.has(memberId)) {
    if (workspaces.size >= MAX_WORKSPACES_IN_MEMORY) {
      const oldestKey = workspaces.keys().next().value
      if (oldestKey) workspaces.delete(oldestKey)
    }
    workspaces.set(memberId, cloneDefaults())
  }
  return workspaces.get(memberId)
}

export function clearPracticeWorkspaces() {
  workspaces.clear()
}

export function validateStudentInput(raw) {
  const name = typeof raw?.name === 'string' ? raw.name.trim() : ''
  const email = typeof raw?.email === 'string' ? raw.email.trim().toLowerCase() : ''
  const course = typeof raw?.course === 'string' ? raw.course.trim() : ''
  const details = {}

  if (!name) details.name = 'Please enter the student name.'
  else if (name.length > 100 || CTRL_RE.test(name)) details.name = 'Name must be 1 to 100 plain text characters.'

  if (!email) details.email = 'Please enter an email address.'
  else if (email.length > 150 || CTRL_RE.test(email) || !EMAIL_RE.test(email)) {
    details.email = 'Enter a valid email address like meera@jslab.example.'
  }

  if (!course) details.course = 'Please enter or select a course.'
  else if (course.length > 50 || CTRL_RE.test(course)) details.course = 'Course must be 1 to 50 plain text characters.'

  return { valid: Object.keys(details).length === 0, details, value: { name, email, course } }
}

function sanitizeRowList(input) {
  if (!Array.isArray(input)) return null
  if (input.length > MAX_PRACTICE_ROWS) return null
  const out = []
  const seenEmails = new Set()
  for (let i = 0; i < input.length; i++) {
    const row = input[i]
    const id = Number(row?.id)
    const check = validateStudentInput(row)
    if (!Number.isInteger(id) || id < 1 || id > 1000000 || !check.valid) continue
    if (seenEmails.has(check.value.email)) continue
    seenEmails.add(check.value.email)
    out.push({ id, ...check.value })
  }
  return out
}

export async function sqlPractice(request, db, member, pathname) {
  if (!member?.id || !['student', 'admin'].includes(member.role)) {
    throw new AccessError('unauthenticated', 401)
  }

  if (pathname === '/api/sql-practice/students' && request.method === 'GET') {
    const rows = getWorkspace(member.id)
    return Response.json({
      ok: true,
      mode: 'controlled-educational-api',
      database: 'js_lab',
      table: 'students',
      count: rows.length,
      students: rows,
    })
  }

  if (pathname === '/api/sql-practice/sync' && request.method === 'POST') {
    const { data: allowed, error: rateError } = await db.rpc('resource_rate', {
      key_value: 'sqlpractice:' + member.id,
      maximum: 120,
      seconds: 60,
    })
    if (rateError) throw new AccessError('service_unavailable', 503)
    if (!allowed) throw new AccessError('rate_limited', 429)

    const body = await jsonBody(request, 32768)
    if (body.reset === true) {
      const fresh = cloneDefaults()
      workspaces.set(member.id, fresh)
      return Response.json({ ok: true, count: fresh.length, students: fresh })
    }
    const sanitized = sanitizeRowList(body.students)
    if (!sanitized) {
      return Response.json(
        { ok: false, error: `Practice sync requires an array of up to ${MAX_PRACTICE_ROWS} valid student rows.`, code: 'invalid_request' },
        { status: 400 },
      )
    }
    workspaces.set(member.id, sanitized)
    return Response.json({ ok: true, count: sanitized.length, students: sanitized })
  }

  if (pathname === '/api/sql-practice/students' && request.method === 'POST') {
    const { data: allowed, error: rateError } = await db.rpc('resource_rate', {
      key_value: 'sqlpractice:' + member.id,
      maximum: 60,
      seconds: 60,
    })
    if (rateError) throw new AccessError('service_unavailable', 503)
    if (!allowed) throw new AccessError('rate_limited', 429)

    const body = await jsonBody(request, 24576)

    // Keep server-side workspace aligned with the student's current browser SQLite table if supplied.
    if (Array.isArray(body.currentStudents)) {
      const synced = sanitizeRowList(body.currentStudents)
      if (synced) workspaces.set(member.id, synced)
    }

    const current = getWorkspace(member.id)
    if (current.length >= MAX_PRACTICE_ROWS) {
      return Response.json(
        {
          ok: false,
          error: `Practice limit reached (${MAX_PRACTICE_ROWS} students). Reset your practice database to continue.`,
          code: 'quota_exceeded',
        },
        { status: 400 },
      )
    }

    const check = validateStudentInput(body)
    if (!check.valid) {
      return Response.json(
        { ok: false, error: 'Please fix the highlighted fields before saving.', code: 'validation_error', details: check.details },
        { status: 400 },
      )
    }

    const { name, email, course } = check.value
    const duplicate = current.some((r) => r.email.toLowerCase() === email)
    if (duplicate) {
      return Response.json(
        {
          ok: false,
          error: 'A student with this email already exists in your practice table (UNIQUE constraint on email).',
          code: 'duplicate_email',
          details: { email: 'Use a different email address — each student email must be unique.' },
        },
        { status: 409 },
      )
    }

    const nextId = current.reduce((max, r) => Math.max(max, r.id), 0) + 1
    const created = { id: nextId, name, email, course }
    workspaces.set(member.id, [...current, created])

    return Response.json(
      {
        ok: true,
        mode: 'controlled-educational-api',
        student: created,
        parameterizedQuery: {
          sql: 'INSERT INTO students (name, email, course) VALUES (?, ?, ?)',
          params: [name, email, course],
        },
        message: `${name} was validated by the practice API and saved to your students table.`,
      },
      { status: 201 },
    )
  }

  throw new AccessError('method_denied', 405)
}
