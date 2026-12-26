import {AccessError,jsonBody} from './access.mjs'
import {fileInfo,validateBytes} from '../supabase/functions/_shared/validation.mjs'
import {FULLSTACK_V3_PROJECTS} from './v3/index.mjs'
const bucket='jslab-projects'
function check(ok){if(!ok)throw new AccessError('invalid_request',400)}
async function rows(query){
 const {data,error}=await query
 if(error)throw new AccessError('service_unavailable',503)
 return data
}
export function visible(a,m){
 return m.role==='admin'||(a.state==='published'&&(!a.audience||a.audience.includes(m.id)))
}
export const available=b=>(b.steps||[]).filter(s=>!s.extension||s.unlocked)
export function studentView({id,brief,revision,files,released,solution},attempted=false){
 const steps=available(brief)
 return {id,brief:{...brief,steps},revision,files:files.filter(f=>!f.step||steps.some(s=>s.id===f.step)),...(released&&attempted?{solution}:{})}
}
function cleanWork(w){
 const clean=r=>r&&({feedback:r.feedback,retry:r.retry,good:r.good,improve:r.improve,suggestions:r.suggestions,practice:r.practice,file:r.file,at:r.at})
 return {...w,attempts:w.attempts.map(({sent,file,repo,demo,review,reviewed,history})=>({sent,file,repo,demo,review:clean(review),reviewed,history:history?.map(clean)}))}
}
export function link(value,repo=false){
 if(!value)return ''
 check(typeof value==='string'&&value.length<=1500)
 let u
 try{u=new URL(value)}catch{check(false)}
 check(u.protocol==='https:'&&!u.username&&!u.password&&(!repo||(u.hostname==='github.com'&&/^\/[\w.-]+\/[\w.-]+\/?$/.test(u.pathname))))
 return u.href
}
export function validateUpload(name,bytes,admin){
 const {ext}=fileInfo(name,bytes.length,'',8388608)
 if(['jpg','jpeg','png'].includes(ext)){validateBytes(bytes,ext);return ext}
 check(ext==='zip'||admin&&ext==='pdf')
 validateBytes(bytes,ext)
 if(ext==='pdf')check(new TextDecoder().decode(bytes.slice(-1024)).includes('%%EOF'))
 else {
  // Inspect directory metadata without extracting or executing student code.
  const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
  let end=bytes.length-22
  while(end>=0&&end>bytes.length-65558&&v.getUint32(end,true)!==0x06054b50)end--
  check(end>=0&&v.getUint32(end,true)===0x06054b50&&end+22+v.getUint16(end+20,true)===bytes.length)
  let offset=v.getUint32(end+16,true),total=0
  const count=v.getUint16(end+10,true)
  check(count>0&&count<=1000)
  for(let i=0;i<count;i++){
   check(offset+46<=end&&v.getUint32(offset,true)===0x02014b50&&!(v.getUint16(offset+8,true)&1))
   total+=v.getUint32(offset+24,true)
   const size=v.getUint16(offset+28,true),local=v.getUint32(offset+42,true)
   const path=bytes.slice(offset+46,offset+46+size)
   const text=new TextDecoder().decode(path)
   check(total<=67108864&&local+30<=offset&&v.getUint32(local,true)===0x04034b50&&v.getUint16(local+26,true)===size&&path.every((b,j)=>bytes[local+30+j]===b))
   check(text&&!/^(\/|[a-z]:)|[\\\0]|(^|\/)\.\.(\/|$)|\.(exe|bat|cmd|ps1|scr|msi|lnk)$/i.test(text)&&(v.getUint32(offset+38,true)>>>28)!==10)
   offset+=46+size+v.getUint16(offset+30,true)+v.getUint16(offset+32,true)
  }
  check(offset===end)
 }
 return ext
}
export async function assignments(req,db,m){
 const admin=m.role==='admin',url=new URL(req.url),store=db.storage.from(bucket)
 const getWork=async ids=>{
  if(!ids.length)return []
  let q=db.from('assignment_work').select('*').in('assignment',ids)
  if(!admin)q=q.eq('student',m.id)
  return rows(q)
 }
 if(req.method==='GET'){
  const id=url.searchParams.get('id'),key=url.searchParams.get('file')
  const a=await rows(db.from('assignments').select('*').eq('id',id).maybeSingle())
  if(!a||!visible(a,m))throw new AccessError('not_found',404)
  const file=[...(admin?a.files:studentView(a).files),...(await getWork([id])).flatMap(w=>w.attempts.flatMap(t=>[t.file,t.review?.file,...(t.history||[]).map(h=>h.file)]))].find(f=>f&&f.key===key)
  if(!file)throw new AccessError('not_found',404)
  const blob=await rows(store.download(file.key))
  return new Response(blob,{headers:{'Content-Type':'application/octet-stream','Content-Disposition':"attachment; filename*=UTF-8''"+encodeURIComponent(file.name)}})
 }
 check(req.method==='POST')
 let body,bytes,name
 if(req.headers.get('content-type')==='application/octet-stream'){
  const len=Number(req.headers.get('content-length'))
  check(len>0&&len<=8388608)
  bytes=new Uint8Array(await req.arrayBuffer())
  check(bytes.length===len)
  body=JSON.parse(decodeURIComponent(req.headers.get('x-project')||'{}'))
  name=body.filename
 }else body=await jsonBody(req,262144)
 const {cmd,id,revision,version}=body
 if(cmd==='seed_v3'){
  if(!admin)throw new AccessError('forbidden')
  const existing=await rows(db.from('assignments').select('id,brief'))
  const titles=new Set(existing.map(x=>x?.brief?.title))
  const created=[]
  for(const project of FULLSTACK_V3_PROJECTS){
   if(titles.has(project.brief.title))continue
   const {data,error}=await db.rpc('project_command',{actor:m.id,cmd:'create',payload:{brief:project.brief,solution:project.solution,audience:[],files:[]}})
   if(error)throw new AccessError('service_unavailable',503)
   created.push(data)
  }
  return Response.json({id:created[0]||'',created,skipped:FULLSTACK_V3_PROJECTS.length-created.length})
 }
 if(cmd==='list'){
  let q=db.from('assignments').select('*').order('created_at',{ascending:false})
  if(!admin)q=q.eq('state','published')
  const items=(await rows(q)).filter(a=>visible(a,m))
  const work=(await getWork(items.map(a=>a.id))).map(cleanWork)
  if(!admin)for(const w of work){const ids=available(items.find(a=>a.id===w.assignment).brief).map(s=>s.id);w.done=w.done.filter(id=>ids.includes(id));if(!ids.includes(w.current_step))w.current_step=null}
  return Response.json({items:items.map(({previous_brief,...a})=>admin?a:studentView(a,work.some(w=>w.assignment===a.id&&w.attempts.length>0))),work,students:admin?await rows(db.from('student_enrollments').select('id,name,email,status').eq('role','student').order('name')):[]})
 }
 const a=cmd==='create'?null:await rows(db.from('assignments').select('*').eq('id',id).maybeSingle())
 if(cmd!=='create'&&(!a||!visible(a,m)))throw new AccessError('not_found',404)
 const p={id,revision,version}
 let action=cmd,file
 if(bytes){
  check(admin?['attach','review'].includes(cmd):cmd==='submit')
  let ext
  try{ext=validateUpload(name,bytes,admin)}catch{check(false)}
  if(cmd==='attach'&&body.kit)check(ext==='zip'&&!body.step)
  if(cmd==='attach'&&body.step)check(a.brief.steps.some(s=>s.id===body.step))
  file={name,...(cmd==='attach'&&body.kit?{kit:true}:{}),step:cmd==='attach'?body.step:undefined,key:m.id+'/'+crypto.randomUUID()+'.'+ext}
 }
 if(cmd==='attach')check(file)
 if(admin&&['create','save','attach'].includes(cmd)){
  const {brief,audience,solution,state,released}=cmd==='attach'?a:body
  check(brief&&typeof brief.title==='string'&&brief.title.trim()&&brief.title.length<=180&&typeof solution==='string')
  check(Array.isArray(brief.steps)&&brief.steps.length<=100&&new Set(brief.steps.map(s=>s.id)).size===brief.steps.length)
  check(Object.entries(brief).every(([k,v])=>k==='steps'||typeof v==='string')&&brief.steps.every(s=>typeof s.title==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(s.id)&&Object.entries(s).every(([k,v])=>['extension','unlocked'].includes(k)?typeof v==='boolean':typeof v==='string')))
  if(state==='published'&&cmd!=='create')check(brief.steps.some(s=>!s.extension)&&brief.steps.every(s=>s.title.trim())&&(audience===null||audience?.length))
  for(const k of ['deadline','marks','duration','rubric','solution'])delete brief[k]
  check(audience===null||Array.isArray(audience)&&audience.every(x=>typeof x==='string'))
  if(cmd!=='create')check(['draft','published','archived'].includes(state)&&typeof released==='boolean')
  const source=cmd==='create'&&body.copy?await rows(db.from('assignments').select('files').eq('id',body.copy).single()):a
  const files=(source?.files||[]).filter(f=>f.key!==body.remove&&!(file?.kit&&f.kit))
  if(file)files.push(file)
  check(files.length<=20)
  Object.assign(p,{brief,audience,solution,state,released,files})
  if(cmd==='attach')action='save'
 }else if(!admin&&cmd==='progress'){
  const ids=available(a.brief).map(s=>s.id)
  check(ids.includes(body.current))
  p.current=body.current
  check(Array.isArray(body.done)&&body.done.length<=100&&body.done.every(x=>ids.includes(x)))
  p.done=body.done
 }else if(!admin&&cmd==='submit'){
  const repo=link(body.repo,true),demo=link(body.demo)
  check(repo||demo||file||body.request===true)
  p.submission={repo,demo,file}
 }else if(admin&&cmd==='review'){
  const {student,retry,good='',improve='',suggestions='',practice=''}=body
  check([good,improve,suggestions,practice].every(v=>typeof v==='string'&&v.length<=1500)&&typeof retry==='boolean')
  Object.assign(p,{student,review:{good,improve,suggestions,practice,retry,file}})
 }else throw new AccessError('forbidden')
 if(file&&cmd!=='attach'){
  const prior=(await getWork([id])).find(w=>w.student===(admin?p.student:m.id))
  check((prior?.revision||1)===version)
  if(admin)check(prior?.attempts.length)
  else check(!prior?.attempts.length||prior.attempts.at(-1).review?.retry)
 }
 if(file)await rows(store.upload(file.key,bytes,{contentType:'application/octet-stream'}))
 const {data,error}=await db.rpc('project_command',{actor:m.id,cmd:action,payload:p})
 if(error){
  if(file&&['40001','42501','22023'].includes(error.code))await store.remove([file.key])
  return Response.json({error:'Work changed or access denied. Refresh before trying again.'},{status:409})
 }
 return Response.json({id:data})
}
