import fs from 'node:fs'
import path from 'node:path'
import { FULLSTACK_V3_PROJECTS } from '../server/v3/index.mjs'

const lines = [
  '-- JS LAB V3 — Intermediate Full-Stack Project Academy',
  '-- Seeds five complete guided full-stack projects strictly as unpublished drafts.',
  '-- Idempotent: skips any project whose title already exists in public.assignments.',
  '-- Preserves EduTrack and all existing projects, progress, submissions, and teacher reviews.',
  '',
]

FULLSTACK_V3_PROJECTS.forEach((project, idx) => {
  const n = idx + 1
  const briefJson = JSON.stringify(project.brief)
  const solutionText = project.solution
  const briefTag = `$v3_brief_${n}$`
  const solTag = `$v3_sol_${n}$`
  if (briefJson.includes(briefTag) || solutionText.includes(solTag)) {
    throw new Error(`Dollar-quote tag collision on set ${n}`)
  }
  const titleSql = project.brief.title.replace(/'/g, "''")
  lines.push(`-- ${project.brief.title} (${project.brief.steps.length} steps)`)
  lines.push('insert into public.assignments(brief, solution, state, audience, released, files)')
  lines.push('select')
  lines.push(`  ${briefTag}${briefJson}${briefTag}::jsonb,`)
  lines.push(`  ${solTag}${solutionText}${solTag},`)
  lines.push("  'draft',")
  lines.push("  '{}'::uuid[],")
  lines.push('  false,')
  lines.push("  '[]'::jsonb")
  lines.push('where not exists (')
  lines.push(`  select 1 from public.assignments where brief->>'title' = '${titleSql}'`)
  lines.push(');')
  lines.push('')
})

const outPath = path.resolve('supabase/migrations/20261226200000_fullstack_project_academy.sql')
fs.writeFileSync(outPath, `${lines.join('\n')}`, 'utf8')
console.log(`Generated ${outPath} (${fs.statSync(outPath).size} bytes, ${FULLSTACK_V3_PROJECTS.length} projects)`)
