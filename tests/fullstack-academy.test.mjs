import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { unzipSync, strFromU8 } from 'fflate'
import { parseHTML } from 'linkedom'
import { FULLSTACK_V3_PROJECTS } from '../server/v3/index.mjs'
import { assignments, studentView, validateUpload, visible } from '../server/assignments.mjs'
import { bundle, pack } from '../src/starter.mjs'

const EXPECTED_SETS = [
  { title: 'SET 1 — Personal Portfolio Website', steps: 31, preview: 'portfolio', folder: 'set1-personal-portfolio', extraHtml: ['frontend/about.html', 'frontend/contact.html'] },
  { title: 'SET 2 — Library Management Website', steps: 30, preview: 'library-mgmt', folder: 'set2-library-management', extraHtml: ['frontend/membership.html'] },
  { title: 'SET 3 — Local Library Website', steps: 33, preview: 'local-library', folder: 'set3-local-library', extraHtml: ['frontend/signup.html'] },
  { title: 'SET 4 — School Website', steps: 31, preview: 'school', folder: 'set4-school-website', extraHtml: ['frontend/admissions.html'] },
  { title: 'SET 5 — Inventory Management Website', steps: 34, preview: 'inventory', folder: 'set5-inventory-management', extraHtml: ['frontend/add-item.html'] },
]

test('V3 full-stack curriculum defines all five sets with 159 steps, six phases, and no grading fields', () => {
  assert.equal(FULLSTACK_V3_PROJECTS.length, 5)
  let totalSteps = 0

  FULLSTACK_V3_PROJECTS.forEach((project, idx) => {
    const exp = EXPECTED_SETS[idx]
    const { brief, solution } = project

    assert.equal(brief.title, exp.title)
    assert.equal(brief.preview, exp.preview)
    assert.equal(brief.sequence, String(idx + 1))
    assert.equal(brief.collection, 'Intermediate Full-Stack Web Development — Set 1 to Set 5')
    assert.equal(brief.steps.length, exp.steps)
    totalSteps += brief.steps.length

    for (const forbidden of ['deadline', 'marks', 'duration', 'rubric', 'solution']) {
      assert.equal(forbidden in brief, false, `${exp.title} brief must not contain ${forbidden}`)
    }

    for (const [k, v] of Object.entries(brief)) {
      if (k !== 'steps') assert.equal(typeof v, 'string', `${exp.title} brief.${k} must be a string`)
    }

    const stepIds = new Set()
    const phases = new Set()
    for (const step of brief.steps) {
      assert.ok(step.id && !stepIds.has(step.id), `duplicate or empty step id in ${exp.title}`)
      stepIds.add(step.id)
      phases.add(step.phase)
      for (const reqKey of ['title', 'phase', 'why', 'concepts', 'instructions', 'expected', 'hints', 'mistakes', 'check']) {
        assert.ok(typeof step[reqKey] === 'string' && step[reqKey].trim().length > 0, `${exp.title} ${step.id} missing ${reqKey}`)
      }
      for (const [k, v] of Object.entries(step)) {
        if (k === 'extension' || k === 'unlocked') assert.equal(typeof v, 'boolean')
        else assert.equal(typeof v, 'string', `${exp.title} ${step.id}.${k} must be a string`)
      }
      if (step.phaseCheck) {
        const parsed = JSON.parse(step.phaseCheck)
        assert.ok(parsed.question && Array.isArray(parsed.options) && parsed.options.length >= 2 && Number.isInteger(parsed.answer) && parsed.explanation)
      }
    }

    assert.equal(phases.size, 6, `${exp.title} must cover all 6 phases`)
    assert.ok(typeof solution === 'string' && solution.length > 2000, `${exp.title} must include private teacher solution`)

    const payloadBytes = Buffer.byteLength(JSON.stringify({ cmd: 'save', brief, solution, state: 'draft', audience: [], released: false, files: [] }), 'utf8')
    assert.ok(payloadBytes < 200000, `${exp.title} payload (${payloadBytes}B) must fit well inside 256 KB worker limit`)
  })

  assert.equal(totalSteps, 159)
})

test('all five full-stack starter kits package multi-folder skeletons without solutions or real secrets', () => {
  FULLSTACK_V3_PROJECTS.forEach((project, idx) => {
    const exp = EXPECTED_SETS[idx]
    const { root, files } = bundle({ ...project.brief, solution: 'PRIVATE_TEACHER_SECRET' })
    const bytes = pack(root, files)

    assert.equal(validateUpload(`${root}.zip`, bytes, true), 'zip')
    const extracted = unzipSync(bytes)

    const requiredFiles = [
      'frontend/index.html',
      'frontend/style.css',
      'frontend/script.js',
      'backend/server.js',
      'backend/package.json',
      'backend/.env.example',
      'database/schema.sql',
      'README.md',
      'INSTRUCTIONS.md',
      'TEST_CASES.md',
      'PROGRESS_CHECKLIST.md',
      ...exp.extraHtml,
    ]

    for (const rel of requiredFiles) {
      assert.ok(rel in files, `${exp.title} starter missing ${rel}`)
      assert.equal(strFromU8(extracted[`${root}/${rel}`]), files[rel])
    }

    for (const [name, content] of Object.entries(files)) {
      assert.doesNotMatch(content, /PRIVATE_TEACHER_SECRET|Teacher Reference Solution/, `${exp.title} starter ${name} leaked solution`)
      if (/\.(js|sql)$/.test(name)) {
        const nonComments = content.replace(/^ *(\/\/|--).*$/gm, '')
        assert.doesNotMatch(nonComments, /bcrypt\.hash\(|pool\.execute\(|INSERT INTO /i, `${exp.title} starter code ${name} leaked executable solution`)
      }
    }

    assert.match(files['backend/server.js'], /TODO/)
    assert.match(files['backend/.env.example'], /replace_with_your_local_mysql_password/)
    assert.match(files['database/schema.sql'], /TODO/)

    for (const htmlFile of Object.keys(files).filter((f) => f.endsWith('.html'))) {
      const { document } = parseHTML(files[htmlFile])
      const ids = Array.from(document.querySelectorAll('[id]'), (el) => el.id)
      assert.equal(new Set(ids).size, ids.length, `${exp.title} ${htmlFile} has duplicate element IDs`)
    }
  })
})

test('Worker seed_v3 is admin-only, creates unpublished drafts idempotently, and accepts large V3 saves', async () => {
  const rows = []
  const db = {
    storage: { from: () => ({}) },
    from(table) {
      assert.equal(table, 'assignments')
      let data = rows
      return {
        select() {
          return this
        },
        eq(k, v) {
          data = data.filter((r) => r[k] === v)
          return this
        },
        maybeSingle() {
          return { data: data[0] || null }
        },
        then(resolve) {
          resolve({ data: data.map((r) => ({ id: r.id, brief: r.brief })) })
        },
      }
    },
    async rpc(fn, args) {
      assert.equal(fn, 'project_command')
      if (args.cmd === 'create') {
        const id = `v3-${rows.length + 1}`
        rows.push({ id, state: 'draft', audience: args.payload.audience, released: false, ...args.payload })
        return { data: id, error: null }
      }
      if (args.cmd === 'save') {
        return { data: args.payload.id, error: null }
      }
      throw new Error(`unexpected rpc ${args.cmd}`)
    },
  }

  const student = { role: 'student', id: 'stu-1' }
  const admin = { role: 'admin', id: 'adm-1' }

  const studentReq = new Request('https://example.org/api/assignments', {
    method: 'POST',
    body: JSON.stringify({ cmd: 'seed_v3' }),
  })
  await assert.rejects(assignments(studentReq, db, student))

  const first = await (
    await assignments(
      new Request('https://example.org/api/assignments', { method: 'POST', body: JSON.stringify({ cmd: 'seed_v3' }) }),
      db,
      admin,
    )
  ).json()
  assert.equal(first.created.length, 5)
  assert.equal(first.skipped, 0)
  assert.equal(rows.length, 5)

  for (const row of rows) {
    assert.equal(row.state, 'draft')
    assert.deepEqual(row.audience, [])
    assert.equal(row.released, false)
    assert.equal(visible(row, student), false)
    assert.equal('solution' in studentView(row), false)
  }

  const second = await (
    await assignments(
      new Request('https://example.org/api/assignments', { method: 'POST', body: JSON.stringify({ cmd: 'seed_v3' }) }),
      db,
      admin,
    )
  ).json()
  assert.equal(second.created.length, 0)
  assert.equal(second.skipped, 5)

  const largest = FULLSTACK_V3_PROJECTS[4]
  const saveRes = await assignments(
    new Request('https://example.org/api/assignments', {
      method: 'POST',
      body: JSON.stringify({
        cmd: 'save',
        id: 'v3-5',
        revision: 1,
        state: 'draft',
        audience: [],
        released: false,
        files: [],
        brief: largest.brief,
        solution: largest.solution,
      }),
    }),
    db,
    admin,
  )
  assert.equal(saveRes.status, 200)
})

test('V3 SQL migration and teacher-only reference solutions exist and follow security rules', () => {
  const migration = readFileSync('supabase/migrations/20261226200000_fullstack_project_academy.sql', 'utf8')
  for (const exp of EXPECTED_SETS) {
    assert.ok(migration.includes(exp.title), `migration missing ${exp.title}`)
    const base = `teacher-solutions/${exp.folder}`
    for (const rel of ['database/schema.sql', 'backend/package.json', 'backend/.env.example', 'backend/server.js', 'frontend/index.html', 'frontend/style.css', 'frontend/script.js']) {
      assert.equal(existsSync(`${base}/${rel}`), true, `missing teacher reference file ${base}/${rel}`)
    }
    const serverSrc = readFileSync(`${base}/backend/server.js`, 'utf8')
    assert.match(serverSrc, /pool\.execute\(/)
    assert.match(serverSrc, /VALUES \(\?/)
    assert.doesNotMatch(serverSrc, /password\s*:\s*["'][^"']+["']/)
  }

  assert.equal((migration.match(/where not exists \(/gi) || []).length, 5)
  assert.equal((migration.match(/'draft',/g) || []).length, 5)
  assert.equal((migration.match(/'\{\}'::uuid\[\],/g) || []).length, 5)

  const set3Server = readFileSync('teacher-solutions/set3-local-library/backend/server.js', 'utf8')
  assert.match(set3Server, /bcrypt\.hash\(/)
  assert.match(set3Server, /rateLimit\(/)
})
