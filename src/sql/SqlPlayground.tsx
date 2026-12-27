import { useEffect, useId, useMemo, useRef, useState } from 'react'
import Editor from 'react-simple-code-editor'
import Prism from 'prismjs'
import 'prismjs/components/prism-sql'
import 'prismjs/components/prism-javascript'
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
  Database,
  Download,
  Eraser,
  FormInput,
  Lightbulb,
  Play,
  Presentation,
  RefreshCw,
  RotateCcw,
  Send,
  Server,
  Sparkles,
  Table2,
  Terminal,
} from 'lucide-react'
import {
  SqlPlaygroundClient,
  type ApiStudentsResponse,
  type PracticeStudent,
  type SqlRunOutcome,
  type TableInfo,
} from './client'
import {
  DAY19_SNIPPETS,
  DAY20_CONCEPTS,
  DAY20_EXPRESS_GET_CODE,
  DAY21_EXPRESS_POST_CODE,
  DAY21_FRONTEND_FETCH_CODE,
  MYSQL_SQLITE_DIFFERENCES,
  SQL_EXERCISES,
  TEACHER_CLASSROOM_DEMOS,
} from './curriculum'
import { PRACTICE_DB_NAME } from './engine.mjs'
import { packMysqlStarterZip } from './starterZip'
import './sql-playground.css'

type LearningTab = 'exercises' | 'day19' | 'day20' | 'day21' | 'teacher'
type ConfirmAction =
  | { kind: 'destructive'; sql: string; warnings: string[] }
  | { kind: 'reset' }
  | null

const DEFAULT_QUERY = 'SELECT * FROM students;'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function exerciseStorageKey(memberId: string) {
  return `jslab.sql.exercises.v1:${memberId || 'local'}`
}

function loadCompletedExercises(memberId: string): string[] {
  try {
    const raw = localStorage.getItem(exerciseStorageKey(memberId))
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

function saveCompletedExercises(memberId: string, ids: string[]) {
  try {
    localStorage.setItem(exerciseStorageKey(memberId), JSON.stringify(ids))
  } catch {}
}

function highlightSql(value: string) {
  return Prism.highlight(value, Prism.languages.sql || Prism.languages.javascript, 'sql')
}

function highlightJs(value: string) {
  return Prism.highlight(value, Prism.languages.javascript, 'javascript')
}

export default function SqlPlayground({
  teacher,
  memberId,
  isAdmin,
}: {
  teacher: boolean
  memberId: string
  isAdmin: boolean
}) {
  const editorId = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const clientRef = useRef<SqlPlaygroundClient | null>(null)

  const [ready, setReady] = useState(false)
  const [initError, setInitError] = useState('')
  const [busy, setBusy] = useState(false)
  const [sql, setSql] = useState(DEFAULT_QUERY)
  const [tables, setTables] = useState<TableInfo[]>([])
  const [students, setStudents] = useState<PracticeStudent[]>([])
  const [expandedTables, setExpandedTables] = useState<Record<string, boolean>>({ students: true })
  const [outcome, setOutcome] = useState<SqlRunOutcome | null>(null)
  const [notice, setNotice] = useState('')
  const [copiedId, setCopiedId] = useState('')
  const [presentMode, setPresentMode] = useState(false)
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null)

  // Learning & Exercises state
  const [activeTab, setActiveTab] = useState<LearningTab>('exercises')
  const [selectedExIdx, setSelectedExIdx] = useState(0)
  const [completedEx, setCompletedEx] = useState<string[]>(() => loadCompletedExercises(memberId))
  const [showHint, setShowHint] = useState(false)
  const [exFeedback, setExFeedback] = useState<{ passed: boolean; feedback: string } | null>(null)

  // Day 20 live GET state
  const [apiBusy, setApiBusy] = useState(false)
  const [apiGetResult, setApiGetResult] = useState<{
    status: number
    endpoint: string
    body: ApiStudentsResponse
  } | null>(null)
  const [apiError, setApiError] = useState('')

  // Day 21 live Form + POST/GET state
  const [formName, setFormName] = useState('')
  const [formEmail, setFormEmail] = useState('')
  const [formCourse, setFormCourse] = useState('JavaScript')
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [formBusy, setFormBusy] = useState(false)
  const [formStatus, setFormStatus] = useState<{ kind: 'success' | 'error'; text: string; sqlNote?: string } | null>(
    null,
  )
  const [lastFormStudent, setLastFormStudent] = useState<PracticeStudent | null>(null)
  const [day21CodeTab, setDay21CodeTab] = useState<'backend' | 'frontend'>('backend')

  const showTeacherTools = teacher || isAdmin

  useEffect(() => {
    setCompletedEx(loadCompletedExercises(memberId))
  }, [memberId])

  useEffect(() => {
    let active = true
    const client = new SqlPlaygroundClient(memberId)
    clientRef.current = client
    setReady(false)
    setInitError('')

    client
      .init()
      .then(async (snap) => {
        if (!active) return
        setTables(snap.tables)
        setStudents(snap.students)
        setReady(true)
        // Run initial SELECT * FROM students; so beginners see real data immediately
        const initial = await client.runQuery(DEFAULT_QUERY)
        if (active) {
          setOutcome(initial)
          setTables(initial.tables)
          setStudents(initial.students)
        }
      })
      .catch((err) => {
        if (!active) return
        setInitError(String(err?.message || err || 'Could not start the SQLite WebAssembly engine.'))
      })

    return () => {
      active = false
      client.dispose()
      clientRef.current = null
    }
  }, [memberId])

  // Open native <dialog> via showModal() when confirmation is needed
  useEffect(() => {
    const dlg = dialogRef.current
    if (!dlg) return
    if (confirmAction && !dlg.open) {
      dlg.showModal()
    } else if (!confirmAction && dlg.open) {
      dlg.close()
    }
  }, [confirmAction])

  const currentExercise = SQL_EXERCISES[selectedExIdx]

  async function executeQuery(queryText = sql, allowDestructive = false) {
    if (!clientRef.current || busy) return
    setBusy(true)
    setNotice('')
    try {
      const res = await clientRef.current.runQuery(queryText, allowDestructive)
      if (!res.ok && res.kind === 'confirm_required') {
        setConfirmAction({
          kind: 'destructive',
          sql: queryText,
          warnings: res.warnings || [res.message || 'This query modifies or removes data.'],
        })
        setOutcome(res)
        return
      }
      setOutcome(res)
      setTables(res.tables)
      setStudents(res.students)
      if (clientRef.current.storageNotice) setNotice(clientRef.current.storageNotice)
    } catch (err: any) {
      setOutcome({
        ok: false,
        kind: 'worker_error',
        message: String(err?.message || 'Unable to execute query.'),
        tables,
        students,
      })
    } finally {
      setBusy(false)
    }
  }

  async function performReset() {
    if (!clientRef.current) return
    setBusy(true)
    setNotice('')
    try {
      const snap = await clientRef.current.reset()
      setTables(snap.tables)
      setStudents(snap.students)
      setSql(DEFAULT_QUERY)
      const fresh = await clientRef.current.runQuery(DEFAULT_QUERY)
      setOutcome(fresh)
      setTables(fresh.tables)
      setStudents(fresh.students)
      setApiGetResult(null)
      setFormStatus({ kind: 'success', text: 'Practice database reset to the 4 sample students (Aisha, Ravi, Nina, Sara).' })
      setNotice('Practice database restored to the initial js_lab dataset.')
    } finally {
      setBusy(false)
    }
  }

  function handleDialogClose() {
    const dlg = dialogRef.current
    const choice = dlg?.returnValue || ''
    if (dlg) dlg.returnValue = ''
    const action = confirmAction
    setConfirmAction(null)
    if (choice === 'confirm' && action) {
      if (action.kind === 'destructive') {
        executeQuery(action.sql, true)
      } else if (action.kind === 'reset') {
        performReset()
      }
    }
  }

  async function copyText(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(key)
      window.setTimeout(() => setCopiedId((prev) => (prev === key ? '' : prev)), 1600)
    } catch {
      setNotice('Copy blocked by browser permissions — select the SQL text and press Ctrl+C.')
    }
  }

  function loadAndOptionallyRun(snippetSql: string, runNow = false) {
    setSql(snippetSql)
    if (runNow) executeQuery(snippetSql)
  }

  function handleCheckExercise() {
    const check = currentExercise.check({
      lastOutcome: outcome,
      students,
      lastFormStudent,
      hasSubmittedForm: !!lastFormStudent,
    })
    setExFeedback(check)
    if (check.passed && !completedEx.includes(currentExercise.id)) {
      const updated = [...completedEx, currentExercise.id]
      setCompletedEx(updated)
      saveCompletedExercises(memberId, updated)
    }
  }

  async function runDay20GetApi() {
    if (!clientRef.current || apiBusy) return
    setApiBusy(true)
    setApiError('')
    try {
      const res = await clientRef.current.fetchStudentsApi(students)
      setApiGetResult(res)
    } catch (err: any) {
      setApiError(String(err?.message || 'Could not fetch /api/sql-practice/students.'))
    } finally {
      setApiBusy(false)
    }
  }

  async function handleDay21Submit(event: React.FormEvent) {
    event.preventDefault()
    if (!clientRef.current || formBusy) return

    const trimmedName = formName.trim()
    const trimmedEmail = formEmail.trim().toLowerCase()
    const trimmedCourse = formCourse.trim()
    const errs: Record<string, string> = {}

    if (!trimmedName) errs.name = 'Please enter a student name.'
    else if (trimmedName.length > 100) errs.name = 'Name must be 100 characters or fewer.'

    if (!trimmedEmail) errs.email = 'Please enter an email address.'
    else if (trimmedEmail.length > 150 || !EMAIL_RE.test(trimmedEmail)) {
      errs.email = 'Enter a valid email like meera@jslab.example.'
    }

    if (!trimmedCourse) errs.course = 'Please enter a course name.'
    else if (trimmedCourse.length > 50) errs.course = 'Course must be 50 characters or fewer.'

    setFormErrors(errs)
    if (Object.keys(errs).length > 0) {
      setFormStatus({ kind: 'error', text: 'Please fix the highlighted form fields before saving.' })
      return
    }

    setFormBusy(true)
    setFormStatus(null)
    try {
      const result = await clientRef.current.submitStudentForm(
        { name: trimmedName, email: trimmedEmail, course: trimmedCourse },
        students,
      )
      if (!result.ok) {
        if (result.postBody.details) setFormErrors(result.postBody.details)
        setFormStatus({
          kind: 'error',
          text: `HTTP ${result.postStatus}: ${result.postBody.error || 'Could not save student.'}`,
        })
        if (result.tables) setTables(result.tables)
        if (result.students) setStudents(result.students)
        return
      }

      if (result.tables) setTables(result.tables)
      if (result.students) setStudents(result.students)
      if (result.getResponse) setApiGetResult(result.getResponse)
      if (result.postBody.student) setLastFormStudent(result.postBody.student)

      setFormName('')
      setFormEmail('')
      setFormErrors({})
      setFormStatus({
        kind: 'success',
        text: `HTTP ${result.postStatus} Created — ${result.postBody.message || 'Student saved!'} List refreshed via GET (${result.students?.length ?? students.length} total students).`,
        sqlNote: result.postBody.parameterizedQuery
          ? `${result.postBody.parameterizedQuery.sql}  // params: ${JSON.stringify(result.postBody.parameterizedQuery.params)}`
          : undefined,
      })
    } catch (err: any) {
      setFormStatus({ kind: 'error', text: String(err?.message || 'Request failed. Please try again.') })
    } finally {
      setFormBusy(false)
    }
  }

  function downloadMysqlStarter() {
    const bytes = packMysqlStarterZip()
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/zip' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'js-lab-day20-21-mysql-starter.zip'
    a.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const tabs: { id: LearningTab; label: string; icon: typeof BookOpen }[] = useMemo(() => {
    const base: { id: LearningTab; label: string; icon: typeof BookOpen }[] = [
      { id: 'exercises', label: `Exercises (${completedEx.length}/${SQL_EXERCISES.length})`, icon: CheckCircle2 },
      { id: 'day19', label: 'Day 19 · SQL Basics', icon: Database },
      { id: 'day20', label: 'Day 20 · JS + Backend + MySQL', icon: Server },
      { id: 'day21', label: 'Day 21 · HTML Form + MySQL', icon: FormInput },
    ]
    if (showTeacherTools) {
      base.push({ id: 'teacher', label: 'Classroom Demos', icon: Presentation })
    }
    return base
  }, [completedEx.length, showTeacherTools])

  return (
    <section className={'sql-page' + (presentMode ? ' present-mode' : '')} aria-label="Built-in SQL Playground">
      <div className="sql-header">
        <div>
          <span className="eyebrow">
            <Database size={13} /> DAYS 19–21 · INTERACTIVE SQL PRACTICE
          </span>
          <h1>
            SQL <em>Playground</em>
          </h1>
          <p>
            Write and run real SQL queries against your own isolated <code>{PRACTICE_DB_NAME}</code> practice database,
            explore how Express APIs return JSON, and test a live HTML registration form without installing MySQL.
          </p>
        </div>
        <div className="sql-header-actions">
          <button
            type="button"
            className={'button small ' + (presentMode ? 'primary' : 'secondary')}
            onClick={() => setPresentMode((v) => !v)}
            aria-pressed={presentMode}
          >
            <Presentation size={14} /> {presentMode ? 'Exit Classroom View' : 'Classroom / Present View'}
          </button>
          <button
            type="button"
            className="button secondary small"
            onClick={() => setConfirmAction({ kind: 'reset' })}
            disabled={!ready || busy}
          >
            <RotateCcw size={14} /> Reset Practice Database
          </button>
        </div>
      </div>

      {/* Honest engine & isolation notice */}
      <div className="sql-engine-banner" role="note">
        <div>
          <strong>SQLite (WebAssembly) Browser Practice Mode</strong> — runs real SQLite 3 inside your browser (not a
          live MySQL Server). Your tables stay isolated to your account on this device and never touch JS LAB&apos;s
          production database.
        </div>
        <div className="sql-engine-badges">
          <span className={'sql-badge ' + (ready ? 'green' : 'yellow')}>
            ● {ready ? 'SQLite WASM ready' : initError ? 'Engine error' : 'Loading SQLite…'}
          </span>
          <span className="sql-badge">2s timeout · 500-row limit</span>
        </div>
      </div>

      {initError && (
        <div className="sql-status-banner error" role="alert">
          <div>
            <strong>Could not load SQLite engine:</strong> {initError}
          </div>
        </div>
      )}

      {notice && (
        <div className="sql-status-banner info" role="status">
          <span>{notice}</span>
        </div>
      )}

      {/* Main workspace: A. Database Panel + B. SQL Editor + C. Results Panel */}
      <div className="sql-workspace-grid">
        {/* A. Database Panel */}
        <aside className="sql-panel" aria-label="Practice database explorer">
          <div className="sql-panel-head">
            <h2>
              <Database size={14} /> Database Explorer
            </h2>
            <span className="sql-badge">{tables.length} {tables.length === 1 ? 'table' : 'tables'}</span>
          </div>
          <div className="sql-db-body">
            <div className="sql-db-name">
              <span>db: {PRACTICE_DB_NAME}</span>
              <span className="muted">SQLite</span>
            </div>

            {tables.length === 0 && ready && (
              <p className="muted" style={{ fontSize: 12, margin: '6px 4px' }}>
                No user tables exist. Click <b>Reset Practice Database</b> to restore <code>students</code>.
              </p>
            )}

            {tables.map((t) => {
              const open = !!expandedTables[t.name]
              return (
                <div className="sql-table-card" key={t.name}>
                  <button
                    type="button"
                    className="sql-table-card-head"
                    aria-expanded={open}
                    onClick={() => setExpandedTables((prev) => ({ ...prev, [t.name]: !prev[t.name] }))}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      <Table2 size={13} /> {t.name}
                    </span>
                    <span className="sql-badge">{t.rowCount} rows</span>
                  </button>
                  {open && (
                    <>
                      <ul className="sql-col-list">
                        {t.columns.map((c) => (
                          <li key={c.name}>
                            <span>{c.name}</span>
                            <span className="sql-col-meta">
                              <span>{c.type}</span>
                              {c.primaryKey && <span className="sql-col-tag pk">PK</span>}
                              {c.unique && <span className="sql-col-tag uq">UQ</span>}
                              {c.notNull && !c.primaryKey && <span className="sql-col-tag">NN</span>}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <div className="sql-table-card-actions">
                        <button
                          type="button"
                          className="sql-mini-btn"
                          onClick={() => loadAndOptionallyRun(`SELECT * FROM ${t.name};`, true)}
                        >
                          <Play size={11} /> View rows
                        </button>
                        <button
                          type="button"
                          className="sql-mini-btn"
                          onClick={() => loadAndOptionallyRun(`PRAGMA table_info(${t.name});`, true)}
                        >
                          <Code2 size={11} /> Columns
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )
            })}
          </div>
        </aside>

        {/* B. SQL Editor + C. Results Panel */}
        <div className="sql-main-col">
          {/* B. SQL Editor */}
          <section
            className="sql-panel"
            aria-label="SQL query editor"
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault()
                executeQuery()
              }
            }}
          >
            <div className="sql-panel-head">
              <h2>
                <Terminal size={14} /> <label htmlFor={editorId}>SQL Editor</label>
              </h2>
              <span className="muted" style={{ fontSize: 10 }}>
                Press Ctrl+Enter to run
              </span>
            </div>

            <div className="sql-quick-chips" aria-label="Quick query examples">
              {DAY19_SNIPPETS.slice(0, 8).map((snip) => (
                <button
                  type="button"
                  key={snip.id}
                  className="sql-chip"
                  onClick={() => setSql(snip.sql)}
                  title={snip.description}
                >
                  {snip.label}
                </button>
              ))}
            </div>

            <div className="sql-editor-wrap">
              <div className="line-numbers" aria-hidden="true">
                {sql.split('\n').map((_, i) => (
                  <div key={i}>{i + 1}</div>
                ))}
              </div>
              <Editor
                value={sql}
                onValueChange={setSql}
                highlight={highlightSql}
                padding={16}
                textareaId={editorId}
                aria-label="SQL query editor"
                style={{
                  fontFamily: 'var(--mono)',
                  fontSize: presentMode ? 16 : 13,
                  lineHeight: '23px',
                  minHeight: 175,
                }}
                tabSize={2}
                insertSpaces
              />
            </div>

            <div className="sql-editor-actions">
              <button
                type="button"
                className="button primary small"
                onClick={() => executeQuery()}
                disabled={!ready || busy}
              >
                <Play size={14} fill="currentColor" /> {busy ? 'Running…' : 'Run Query'}
              </button>
              <button type="button" className="button secondary small" onClick={() => setSql('')} disabled={busy}>
                <Eraser size={14} /> Clear Editor
              </button>
              <button
                type="button"
                className="icon-label"
                onClick={() => copyText(sql, 'editor')}
                disabled={!sql.trim()}
              >
                {copiedId === 'editor' ? <Check size={14} /> : <Copy size={14} />}{' '}
                {copiedId === 'editor' ? 'Copied' : 'Copy SQL'}
              </button>
              <span className="sql-spacer">Shared live table: {PRACTICE_DB_NAME}.students ({students.length} rows)</span>
            </div>
          </section>

          {/* C. Results Panel */}
          <section className="sql-panel" aria-label="Query results">
            <div className="sql-panel-head">
              <h2>
                <Table2 size={14} /> Results
              </h2>
              {outcome?.elapsedMs !== undefined && (
                <span className="sql-badge">{outcome.elapsedMs} ms</span>
              )}
            </div>

            <div className="sql-results-body" aria-live="polite">
              {!outcome && (
                <p className="muted" style={{ margin: 0, fontSize: 12 }}>
                  Write a SQL query above and click <b>Run Query</b> to see live results.
                </p>
              )}

              {/* MySQL vs SQLite Honest Difference Message */}
              {outcome && !outcome.ok && outcome.kind === 'mysql_difference' && (
                <div className="sql-status-banner info">
                  <div>
                    <strong>MySQL vs. SQLite difference ({outcome.command})</strong>
                    <p style={{ margin: '6px 0 0', color: 'inherit', fontSize: 12 }}>{outcome.message}</p>
                  </div>
                  {outcome.equivalentSql && (
                    <button
                      type="button"
                      className="button primary small"
                      onClick={() => loadAndOptionallyRun(outcome.equivalentSql!, true)}
                    >
                      {outcome.equivalentLabel || 'Run SQLite equivalent'} <ArrowRight size={13} />
                    </button>
                  )}
                </div>
              )}

              {/* Blocked / Empty / Timeout / Quota */}
              {outcome &&
                !outcome.ok &&
                ['empty', 'blocked', 'timeout', 'quota_exceeded', 'worker_error', 'confirm_required'].includes(
                  outcome.kind || '',
                ) && (
                  <div
                    className={
                      'sql-status-banner ' +
                      (outcome.kind === 'confirm_required' || outcome.kind === 'empty' ? 'info' : 'error')
                    }
                  >
                    <div>
                      <strong>
                        {outcome.kind === 'confirm_required'
                          ? 'Confirmation required before destructive query'
                          : outcome.kind === 'timeout'
                            ? 'Query timed out'
                            : outcome.kind === 'blocked'
                              ? 'Command blocked in student sandbox'
                              : 'Notice'}
                      </strong>
                      <p style={{ margin: '4px 0 0', color: 'inherit', fontSize: 12 }}>{outcome.message}</p>
                    </div>
                  </div>
                )}

              {/* Friendly SQL Error */}
              {outcome && !outcome.ok && outcome.kind === 'sql_error' && outcome.error && (
                <div className="sql-status-banner error">
                  <div style={{ width: '100%' }}>
                    <strong>
                      <AlertTriangle size={14} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 6 }} />
                      {outcome.error.title}
                    </strong>
                    <p style={{ margin: '6px 0 0', color: 'inherit', fontSize: 12 }}>{outcome.error.hint}</p>
                    <pre className="sql-raw-error">{outcome.error.raw}</pre>
                  </div>
                </div>
              )}

              {/* Successful Result Sets & Mutation Banners */}
              {outcome &&
                (outcome.results || outcome.partialResults || []).map((res, idx) =>
                  res.kind === 'mutation' ? (
                    <div className="sql-status-banner success" key={idx}>
                      <span>
                        <CheckCircle2 size={14} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 6 }} />
                        {res.message}
                      </span>
                    </div>
                  ) : (
                    <div key={idx}>
                      <div
                        tabIndex={0}
                        role="region"
                        aria-labelledby={`sql-cap-${idx}`}
                        className="sql-table-wrap"
                      >
                        <table className="sql-table">
                          <caption id={`sql-cap-${idx}`}>
                            Returned <strong>{res.rowCount}</strong> {res.rowCount === 1 ? 'row' : 'rows'}
                            {res.truncated ? ' (display capped at 500 rows)' : ''}
                          </caption>
                          <thead>
                            <tr>
                              {res.columns.map((col, ci) => (
                                <th scope="col" key={ci}>
                                  {col}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {res.rows.length === 0 ? (
                              <tr>
                                <td colSpan={res.columns.length} className="muted">
                                  Query succeeded — 0 rows matched.
                                </td>
                              </tr>
                            ) : (
                              res.rows.map((row, ri) => (
                                <tr key={ri}>
                                  {row.map((cell, ci) => (
                                    <td key={ci}>
                                      {cell === null || cell === undefined ? (
                                        <span className="sql-null-cell">NULL</span>
                                      ) : (
                                        String(cell)
                                      )}
                                    </td>
                                  ))}
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ),
                )}
            </div>
          </section>
        </div>
      </div>

      {/* D. Learning & Exercises Panel */}
      <section className="sql-panel" aria-label="Days 19 to 21 lessons and exercises">
        <div
          className="sql-tablist"
          role="tablist"
          aria-label="SQL learning sections"
          onKeyDown={(e) => {
            const idx = tabs.findIndex((t) => t.id === activeTab)
            if (idx < 0) return
            let nextIdx = -1
            if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length
            else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length
            else if (e.key === 'Home') nextIdx = 0
            else if (e.key === 'End') nextIdx = tabs.length - 1
            if (nextIdx >= 0) {
              e.preventDefault()
              const nextTab = tabs[nextIdx]
              setActiveTab(nextTab.id)
              document.getElementById(`sql-tab-${nextTab.id}`)?.focus()
            }
          }}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon
            const selected = activeTab === tab.id
            return (
              <button
                key={tab.id}
                id={`sql-tab-${tab.id}`}
                type="button"
                role="tab"
                className="sql-tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={14} /> {tab.label}
              </button>
            )
          })}
        </div>

        {/* TAB 1: Guided Exercises (1-8) */}
        <div
          role="tabpanel"
          aria-labelledby="sql-tab-exercises"
          hidden={activeTab !== 'exercises'}
        >
          <div className="sql-tabpanel-inner">
            <div className="sql-ex-pills" aria-label="Select an exercise">
              {SQL_EXERCISES.map((ex, idx) => {
                const done = completedEx.includes(ex.id)
                return (
                  <button
                    type="button"
                    key={ex.id}
                    className={'sql-ex-pill' + (idx === selectedExIdx ? ' active' : '') + (done ? ' done' : '')}
                    onClick={() => {
                      setSelectedExIdx(idx)
                      setShowHint(false)
                      setExFeedback(null)
                    }}
                  >
                    {done && <Check size={12} />} Ex {ex.number} · Day {ex.day}
                  </button>
                )
              })}
            </div>

            <div className="sql-ex-card">
              <span className="eyebrow">
                EXERCISE {currentExercise.number} OF {SQL_EXERCISES.length} · DAY {currentExercise.day}
              </span>
              <h3>{currentExercise.title}</h3>
              <p style={{ margin: '0 0 8px', fontSize: 13 }}>{currentExercise.task}</p>
              <p className="muted" style={{ margin: 0, fontSize: 12 }}>
                <b>Expected result:</b> {currentExercise.expected}
              </p>

              <div className="sql-ex-actions">
                {currentExercise.usesForm ? (
                  <button
                    type="button"
                    className="button primary small"
                    onClick={() => setActiveTab('day21')}
                  >
                    <FormInput size={14} /> Open Day 21 Registration Form
                  </button>
                ) : (
                  <>
                    {currentExercise.starterSql && (
                      <button
                        type="button"
                        className="button secondary small"
                        onClick={() => setSql(currentExercise.starterSql!)}
                      >
                        <Code2 size={14} /> Load Starter SQL
                      </button>
                    )}
                    <button
                      type="button"
                      className="button secondary small"
                      onClick={() => executeQuery()}
                      disabled={!ready || busy}
                    >
                      <Play size={14} /> Run Query
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className="button primary small"
                  onClick={handleCheckExercise}
                  disabled={!ready}
                >
                  <CheckCircle2 size={14} /> Check Answer
                </button>
                <button
                  type="button"
                  className="icon-label"
                  onClick={() => setShowHint((v) => !v)}
                >
                  <Lightbulb size={14} /> {showHint ? 'Hide Hint' : 'Show Hint'}
                </button>
              </div>

              {showHint && (
                <div className="hint" style={{ marginTop: 14, marginBottom: 0 }}>
                  <Lightbulb size={16} />
                  <span>{currentExercise.hint}</span>
                </div>
              )}

              {exFeedback && (
                <div
                  className={'sql-status-banner ' + (exFeedback.passed ? 'success' : 'info')}
                  style={{ marginTop: 14, marginBottom: 0 }}
                  role="status"
                >
                  <span>{exFeedback.feedback}</span>
                  {exFeedback.passed && selectedExIdx < SQL_EXERCISES.length - 1 && (
                    <button
                      type="button"
                      className="button secondary small"
                      onClick={() => {
                        setSelectedExIdx(selectedExIdx + 1)
                        setShowHint(false)
                        setExFeedback(null)
                      }}
                    >
                      Next Exercise <ArrowRight size={13} />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* TAB 2: Day 19 — SQL Basics */}
        <div role="tabpanel" aria-labelledby="sql-tab-day19" hidden={activeTab !== 'day19'}>
          <div className="sql-tabpanel-inner">
            <h3 style={{ marginBottom: 6 }}>Day 19 — SQL Basics &amp; CRUD Practice</h3>
            <p style={{ fontSize: 13, marginBottom: 16 }}>
              Practise <code>CREATE TABLE</code>, constraints, <code>INSERT INTO</code>, <code>SELECT</code>,{' '}
              <code>WHERE</code>, <code>AND / OR</code>, <code>LIKE</code>, <code>ORDER BY</code>, <code>LIMIT</code>,{' '}
              <code>COUNT</code>, <code>UPDATE</code>, and <code>DELETE</code>. Click any example to load or run it.
            </p>

            <div className="sql-snippet-grid">
              {DAY19_SNIPPETS.map((snip) => (
                <article className="sql-snippet-card" key={snip.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <strong style={{ fontSize: 12, color: '#f0f1f6' }}>{snip.label}</strong>
                    <span className="sql-badge">{snip.topic}</span>
                  </div>
                  <p style={{ fontSize: 11, margin: 0 }}>{snip.description}</p>
                  <pre>{snip.sql}</pre>
                  <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                    <button
                      type="button"
                      className="sql-mini-btn"
                      onClick={() => loadAndOptionallyRun(snip.sql, false)}
                    >
                      Insert
                    </button>
                    <button
                      type="button"
                      className="sql-mini-btn"
                      onClick={() => loadAndOptionallyRun(snip.sql, true)}
                    >
                      <Play size={11} /> Run
                    </button>
                    <button
                      type="button"
                      className="sql-mini-btn"
                      onClick={() => copyText(snip.sql, snip.id)}
                    >
                      {copiedId === snip.id ? <Check size={11} /> : <Copy size={11} />}{' '}
                      {copiedId === snip.id ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <h4 style={{ marginBottom: 10 }}>MySQL vs. SQLite — Important Classroom Differences</h4>
            <div tabIndex={0} role="region" aria-label="MySQL and SQLite differences" className="sql-table-wrap">
              <table className="sql-table">
                <thead>
                  <tr>
                    <th scope="col">MySQL Server (Classroom Notes)</th>
                    <th scope="col">SQLite (This Browser Playground)</th>
                    <th scope="col">Explanation</th>
                  </tr>
                </thead>
                <tbody>
                  {MYSQL_SQLITE_DIFFERENCES.map((diff) => (
                    <tr key={diff.mysql}>
                      <td style={{ whiteSpace: 'normal' }}>
                        <code>{diff.mysql}</code>
                      </td>
                      <td style={{ whiteSpace: 'normal' }}>
                        <code>{diff.sqlite}</code>
                      </td>
                      <td style={{ whiteSpace: 'normal' }}>{diff.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* TAB 3: Day 20 — JavaScript + Backend + MySQL */}
        <div role="tabpanel" aria-labelledby="sql-tab-day20" hidden={activeTab !== 'day20'}>
          <div className="sql-tabpanel-inner">
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, marginBottom: 14 }}>
              <div>
                <h3 style={{ marginBottom: 6 }}>Day 20 — JavaScript + Express API + MySQL</h3>
                <p style={{ fontSize: 13, margin: 0 }}>
                  Understand how browser JavaScript fetches JSON from an Express backend instead of connecting directly
                  to MySQL.
                </p>
              </div>
              <button type="button" className="button secondary small" onClick={downloadMysqlStarter}>
                <Download size={14} /> Download Local Node + Express + mysql2 Starter (.zip)
              </button>
            </div>

            <div className="sql-arch-flow" aria-label="Frontend to database architecture">
              <span className="sql-arch-node">Browser JavaScript (fetch)</span>
              <ArrowRight size={14} />
              <span className="sql-arch-node accent">HTTP GET /api/students</span>
              <ArrowRight size={14} />
              <span className="sql-arch-node">Node.js + Express</span>
              <ArrowRight size={14} />
              <span className="sql-arch-node">mysql2 (SELECT)</span>
              <ArrowRight size={14} />
              <span className="sql-arch-node accent">MySQL (js_lab.students)</span>
              <ArrowRight size={14} />
              <span className="sql-arch-node">JSON Response → Browser</span>
            </div>

            <div className="sql-concept-grid">
              {DAY20_CONCEPTS.map((c) => (
                <div className="sql-concept-card" key={c.term}>
                  <strong>{c.term}</strong>
                  <p>{c.role}</p>
                </div>
              ))}
            </div>

            <div className="sql-status-banner info" style={{ marginBottom: 16 }}>
              <span>
                <strong>Hosted Educational API Equivalent:</strong> Arbitrary Node.js servers do not run inside this
                hosted browser site. Clicking <b>Send GET Request</b> below calls JS LAB&apos;s controlled,
                authenticated practice endpoint (<code>/api/sql-practice/students</code>) synced with your live{' '}
                <code>students</code> table. Download the starter ZIP above to run the exact local{' '}
                <code>server.js</code> + MySQL setup on your computer.
              </span>
            </div>

            <div className="sql-split">
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <strong style={{ fontSize: 12 }}>Example Backend Code (Express + mysql2)</strong>
                  <button
                    type="button"
                    className="sql-mini-btn"
                    onClick={() => copyText(DAY20_EXPRESS_GET_CODE, 'day20-code')}
                  >
                    {copiedId === 'day20-code' ? <Check size={11} /> : <Copy size={11} />}{' '}
                    {copiedId === 'day20-code' ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <pre
                  className="sql-code-block"
                  dangerouslySetInnerHTML={{ __html: highlightJs(DAY20_EXPRESS_GET_CODE) }}
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <strong style={{ fontSize: 12 }}>Live Controlled GET Practice Endpoint</strong>
                  <button
                    type="button"
                    className="button primary small"
                    onClick={runDay20GetApi}
                    disabled={!ready || apiBusy}
                  >
                    <RefreshCw size={13} /> {apiBusy ? 'Fetching…' : 'Send GET Request'}
                  </button>
                </div>

                {apiError && <div className="sql-status-banner error">{apiError}</div>}

                {apiGetResult ? (
                  <>
                    <div className="sql-status-banner success" style={{ marginBottom: 10 }}>
                      <span>
                        <code>{apiGetResult.endpoint}</code> → <strong>HTTP {apiGetResult.status} OK</strong> (
                        {apiGetResult.body.count} students)
                      </span>
                    </div>
                    <pre className="sql-code-block" style={{ maxHeight: 240 }}>
                      {JSON.stringify(apiGetResult.body, null, 2)}
                    </pre>
                  </>
                ) : (
                  <div className="sql-form-card">
                    <p style={{ margin: 0, fontSize: 12 }}>
                      Click <b>Send GET Request</b> to fetch your current isolated <code>students</code> rows as real
                      JSON. Any <code>INSERT</code>, <code>UPDATE</code>, or <code>DELETE</code> you ran in Day 19
                      appears here immediately.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* TAB 4: Day 21 — HTML Form + JavaScript + Database */}
        <div role="tabpanel" aria-labelledby="sql-tab-day21" hidden={activeTab !== 'day21'}>
          <div className="sql-tabpanel-inner">
            <h3 style={{ marginBottom: 6 }}>Day 21 — HTML Form + fetch() POST + Database</h3>
            <p style={{ fontSize: 13, marginBottom: 16 }}>
              Submit this form to run client validation, send a real <code>fetch()</code> <code>POST</code> request with
              server-side validation, insert into your exact same <code>students</code> table using parameterized SQL,
              and refresh the list with a <code>GET</code> request.
            </p>

            <div className="sql-split">
              {/* Live Student Registration Application */}
              <div className="sql-form-card">
                <h4 style={{ marginBottom: 12 }}>Live Student Registration Form</h4>
                <form className="sql-form" onSubmit={handleDay21Submit} noValidate>
                  <div className="sql-field">
                    <label htmlFor="sql-reg-name">Name</label>
                    <input
                      id="sql-reg-name"
                      name="name"
                      type="text"
                      value={formName}
                      onChange={(e) => {
                        setFormName(e.target.value)
                        if (formErrors.name) setFormErrors((p) => ({ ...p, name: '' }))
                      }}
                      placeholder="e.g. Meera"
                      aria-invalid={!!formErrors.name}
                      aria-describedby={formErrors.name ? 'sql-err-name' : undefined}
                      required
                    />
                    {formErrors.name && (
                      <p id="sql-err-name" className="sql-field-err">
                        {formErrors.name}
                      </p>
                    )}
                  </div>

                  <div className="sql-field">
                    <label htmlFor="sql-reg-email">Email (must be UNIQUE)</label>
                    <input
                      id="sql-reg-email"
                      name="email"
                      type="email"
                      value={formEmail}
                      onChange={(e) => {
                        setFormEmail(e.target.value)
                        if (formErrors.email) setFormErrors((p) => ({ ...p, email: '' }))
                      }}
                      placeholder="e.g. meera@jslab.example"
                      aria-invalid={!!formErrors.email}
                      aria-describedby={formErrors.email ? 'sql-err-email' : undefined}
                      required
                    />
                    {formErrors.email && (
                      <p id="sql-err-email" className="sql-field-err">
                        {formErrors.email}
                      </p>
                    )}
                  </div>

                  <div className="sql-field">
                    <label htmlFor="sql-reg-course">Course</label>
                    <input
                      id="sql-reg-course"
                      name="course"
                      type="text"
                      value={formCourse}
                      onChange={(e) => {
                        setFormCourse(e.target.value)
                        if (formErrors.course) setFormErrors((p) => ({ ...p, course: '' }))
                      }}
                      placeholder="e.g. JavaScript"
                      aria-invalid={!!formErrors.course}
                      aria-describedby={formErrors.course ? 'sql-err-course' : undefined}
                      required
                    />
                    {formErrors.course && (
                      <p id="sql-err-course" className="sql-field-err">
                        {formErrors.course}
                      </p>
                    )}
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
                    <button type="submit" className="button primary small" disabled={!ready || formBusy}>
                      <Send size={13} /> {formBusy ? 'Saving…' : 'Save Student'}
                    </button>
                    <button
                      type="button"
                      className="button secondary small"
                      onClick={() => {
                        loadAndOptionallyRun('SELECT * FROM students;', true)
                        window.scrollTo({ top: 0, behavior: 'smooth' })
                      }}
                    >
                      <Play size={13} /> Verify with SELECT * FROM students;
                    </button>
                  </div>
                </form>

                {formStatus && (
                  <div
                    className={'sql-status-banner ' + formStatus.kind}
                    style={{ marginTop: 14, marginBottom: 0 }}
                    role="status"
                    aria-live="polite"
                  >
                    <div>
                      <span>{formStatus.text}</span>
                      {formStatus.sqlNote && (
                        <pre className="sql-raw-error" style={{ color: '#b7e0c9', borderColor: '#305744' }}>
                          {formStatus.sqlNote}
                        </pre>
                      )}
                    </div>
                  </div>
                )}

                <h4 style={{ marginTop: 18, marginBottom: 8 }}>
                  Live Students Table ({students.length} {students.length === 1 ? 'record' : 'records'})
                </h4>
                <div tabIndex={0} role="region" aria-label="Registered practice students" className="sql-table-wrap">
                  <table className="sql-table">
                    <thead>
                      <tr>
                        <th scope="col">id</th>
                        <th scope="col">name</th>
                        <th scope="col">email</th>
                        <th scope="col">course</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.map((s) => (
                        <tr key={s.id}>
                          <td>{s.id}</td>
                          <td>{s.name}</td>
                          <td>{s.email}</td>
                          <td>{s.course}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Equivalent Node.js/Express + Browser Fetch Code */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className={'sql-mini-btn'}
                      style={day21CodeTab === 'backend' ? { borderColor: 'var(--yellow)', color: 'var(--yellow)' } : undefined}
                      onClick={() => setDay21CodeTab('backend')}
                    >
                      Express POST /api/students
                    </button>
                    <button
                      type="button"
                      className={'sql-mini-btn'}
                      style={day21CodeTab === 'frontend' ? { borderColor: 'var(--yellow)', color: 'var(--yellow)' } : undefined}
                      onClick={() => setDay21CodeTab('frontend')}
                    >
                      Browser fetch() Form JS
                    </button>
                  </div>
                  <button
                    type="button"
                    className="sql-mini-btn"
                    onClick={() =>
                      copyText(
                        day21CodeTab === 'backend' ? DAY21_EXPRESS_POST_CODE : DAY21_FRONTEND_FETCH_CODE,
                        'day21-code',
                      )
                    }
                  >
                    {copiedId === 'day21-code' ? <Check size={11} /> : <Copy size={11} />}{' '}
                    {copiedId === 'day21-code' ? 'Copied' : 'Copy'}
                  </button>
                </div>

                <pre
                  className="sql-code-block"
                  dangerouslySetInnerHTML={{
                    __html: highlightJs(
                      day21CodeTab === 'backend' ? DAY21_EXPRESS_POST_CODE : DAY21_FRONTEND_FETCH_CODE,
                    ),
                  }}
                />
                <p className="muted" style={{ fontSize: 12, marginTop: 10 }}>
                  <Sparkles size={13} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 5 }} />
                  Notice the <code>VALUES (?, ?, ?)</code> placeholders: values are sent separately from SQL syntax so
                  input like <code>O&apos;Reilly</code> or <code>&apos;; DROP TABLE students; --</code> is always stored
                  safely as plain text.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* TAB 5: Teacher Classroom Demos */}
        {showTeacherTools && (
          <div role="tabpanel" aria-labelledby="sql-tab-teacher" hidden={activeTab !== 'teacher'}>
            <div className="sql-tabpanel-inner">
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, marginBottom: 14 }}>
                <div>
                  <h3 style={{ marginBottom: 6 }}>Teacher Classroom Demonstrations (Days 19–21)</h3>
                  <p style={{ fontSize: 13, margin: 0 }}>
                    Ready-made live demos for projector teaching. Your dataset stays isolated to your own teacher
                    account.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="button primary small"
                    onClick={() => setPresentMode((v) => !v)}
                  >
                    <Presentation size={14} /> {presentMode ? 'Standard Size' : 'Enable Present Mode'}
                  </button>
                  <button
                    type="button"
                    className="button secondary small"
                    onClick={() => setConfirmAction({ kind: 'reset' })}
                  >
                    <RotateCcw size={14} /> Reset Example Dataset
                  </button>
                </div>
              </div>

              <div className="sql-snippet-grid">
                {TEACHER_CLASSROOM_DEMOS.map((demo) => (
                  <article className="sql-snippet-card" key={demo.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                      <strong style={{ fontSize: 12, color: 'var(--yellow)' }}>{demo.label}</strong>
                      <span className="sql-badge">{demo.topic}</span>
                    </div>
                    <p style={{ fontSize: 11, margin: 0 }}>{demo.description}</p>
                    <pre>{demo.sql}</pre>
                    <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                      <button
                        type="button"
                        className="sql-mini-btn"
                        onClick={() => loadAndOptionallyRun(demo.sql, true)}
                      >
                        <Play size={11} /> Run Demo
                      </button>
                      <button
                        type="button"
                        className="sql-mini-btn"
                        onClick={() => copyText(demo.sql, demo.id)}
                      >
                        {copiedId === demo.id ? <Check size={11} /> : <Copy size={11} />}{' '}
                        {copiedId === demo.id ? 'Copied' : 'Copy SQL'}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Native <dialog> confirmation for destructive SQL & database resets (Modern Web Guidance) */}
      <dialog
        ref={dialogRef}
        className="sql-confirm-dialog"
        aria-labelledby="sql-confirm-title"
        onClose={handleDialogClose}
      >
        <h1 id="sql-confirm-title">
          {confirmAction?.kind === 'reset' ? 'Reset practice database?' : 'Confirm destructive SQL query'}
        </h1>
        {confirmAction?.kind === 'reset' ? (
          <p>
            This restores <code>{PRACTICE_DB_NAME}.students</code> back to the 4 original sample students (Aisha, Ravi,
            Nina, Sara) and removes any custom practice tables you created. Your JS LAB chapter progress is not
            affected.
          </p>
        ) : (
          <>
            <p>{confirmAction?.warnings.join(' ')}</p>
            <p className="muted" style={{ fontSize: 12 }}>
              In real production databases, running UPDATE or DELETE without a WHERE clause can cause serious data loss.
              You can always recover here with Reset Practice Database.
            </p>
          </>
        )}
        <form method="dialog" className="sql-dialog-actions">
          <button type="submit" value="cancel" className="button secondary small" autoFocus>
            Cancel
          </button>
          <button type="submit" value="confirm" className="button primary small">
            {confirmAction?.kind === 'reset' ? 'Reset Database' : 'Run Query Anyway'}
          </button>
        </form>
      </dialog>
    </section>
  )
}
