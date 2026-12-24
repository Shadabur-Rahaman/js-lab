import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {unzipSync,strFromU8} from 'fflate'
import {parseHTML} from 'linkedom'
import {bundle,guide,pack} from '../src/starter.mjs'
import {validateUpload} from '../server/assignments.mjs'

test('EduTrack archive matches every guided step without solutions',()=>{
 const b=guide(JSON.parse(readFileSync('supabase/migrations/20261214182654_guided_projects.sql','utf8').split('$edu$')[1]))
 const {root,files}=bundle({...b,solution:'PRIVATE'})
 const bytes=pack(root,files)
 assert.equal(validateUpload('starter.zip',bytes,true),'zip')
 const extracted=unzipSync(bytes)
 assert.equal(Object.keys(extracted).length,7)
 for(const [name,content] of Object.entries(files)){
  assert.equal(strFromU8(extracted[root+'/'+name]),content)
  assert.doesNotMatch(content,/PRIVATE|Phase 5/)
 }
 const {document}=parseHTML(files['index.html'])
 const ids=Array.from(document.querySelectorAll('[id]'),el=>el.id)
 assert.equal(new Set(ids).size,ids.length)
 const js=files['script.js']
 assert.equal(js.match(/^\/\/ TODO /gm).length,19)
 assert.equal(js.replace(/^ *\/\/.*$/gm,'').replace(/\s/g,''),'functioncalculateTotal(records){}')
 for(const [i,s] of b.steps.slice(0,19).entries()){
  for(const key of ['target','input','test','why','concepts','instructions','expected','check','hints','mistakes'])assert.ok(s[key],key)
  for(const selector of s.target.match(/#[a-z]+|(?<=\s)\.[a-z]+/gi)||[])assert.ok(document.querySelector(selector),selector)
  for(const file of ['script.js','PROGRESS_CHECKLIST.md','INSTRUCTIONS.md'])assert.ok(files[file].includes('TODO '+i+' · '+s.title))
 }
})
