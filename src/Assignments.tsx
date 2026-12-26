import {Kit,KitEditor} from './StarterKit'
import {guide} from './starter.mjs'
import {isFullstackPreview} from './fullstackStarters.mjs'
import {ArchitectureDiagram,DesignReference,PhaseCheck} from './ProjectPreviews'
import {useState,useEffect} from 'react'
import {ListChecks,Download,Plus,Check,ArrowRight,Lock,Sparkles} from 'lucide-react'
import {useMember} from './access/PrivateGate'
import {privateApi,uploadHeaders} from './access/session'
import {protectedJson} from './access/http.mjs'
import './assignments.css'
const endpoint='/api/assignments'
type Asset={kit?:boolean,name:string,key:string,step?:string}
type Step={id:string,title:string,extension?:boolean,unlocked?:boolean,[key:string]:string|boolean|undefined}
type Brief={title:string,steps:Step[],[key:string]:any}
type Project={publishNow?:boolean,id:string,brief:Brief,files:Asset[],state:string,solution:string,released:boolean,audience:string[]|null,revision:number}
type Review={good:string,improve:string,suggestions:string,practice:string,feedback?:string,retry:boolean,file?:Asset}
type Attempt={repo?:string,demo?:string,file?:Asset,sent:string,review?:Review,history?:Review[]}
type Work={assignment:string,student:string,revision:number,done:string[],current_step?:string,attempts:Attempt[]}
type Data={items:Project[],students:{id:string,name:string,email:string,status:string}[],work:Work[]}
const lines=(v:unknown)=>String(v||'').split('\n').filter(x=>x.trim())
const names=['Project basics','Before you start','Build steps','Resources','Review & publish']
const basics={title:'Project title',description:'Short introduction',difficulty:'Difficulty',technologies:'Technologies',collection:'Learning collection · optional',sequence:'Recommended sequence number · optional',prerequisiteProject:'Recommended prior project · optional',cover:'Cover or design reference · HTTPS link'}
const prep={prerequisites:'Required knowledge',objectives:'What students will learn',software:'Software',folder:'Folder structure',architecture:'Full-stack architecture explanation · optional',links:'Study materials or submission guide · one item per line'}
const resources={setup:'Setup instructions',tests:'Test cases and expected results',troubleshooting:'Common errors and troubleshooting · optional',improvements:'Optional improvements · optional',startImage:'Starter screenshot · HTTPS image URL',startPreview:'Custom starter preview description',finalImage:'Expected result · HTTPS image URL',design:'Design references',sample:'Sample data',starter:'Starter code',lessons:'Related lesson numbers · separated by commas',expected:'Final expected output'}
const stepFields={phase:'Phase heading · optional',target:'File, selector, endpoint or SQL table',input:'Expected input',test:'How to test',title:'Step title',why:'Understand (concept explanation)',concepts:'Concepts introduced or recalled',build:'What to build',instructions:'Instructions',example:'Small syntax example',expected:'Expected output',question:'Self-check question',hints:'Hints · approach, concept, example on separate lines',mistakes:'Common mistakes & debugging',check:'Checklist · one item per line',lessons:'Step related lesson numbers · comma-separated',video:'Optional teacher video or reference · HTTPS link',quiz:'Optional phase knowledge check JSON · optional'}
const feedback={good:'What went well',improve:'What to improve',suggestions:'Coding suggestions',practice:'Practise next'}
const statuses=['Available','In progress','Ready for review','Needs improvement','Completed']
const allowed=(a:Project)=>a.brief.steps.filter(s=>!s.extension||s.unlocked)
function progress(a:Project,w?:Work){
 const core=a.brief.steps.filter(s=>!s.extension)
 const done=core.filter(s=>w?.done.includes(s.id)).length
 const last=w?.attempts.at(-1)
 const complete=!!core.length&&done===core.length
 const status=last?.review?last.review.retry?3:4:last?2:complete?4:w?.current_step||done?1:0
 return {status:statuses[status],percent:core.length?Math.round(done/core.length*100):0,complete}
}
function Text({value,label}:{value:unknown,label:string}){return value?<div><h3>{label}</h3><p>{String(value)}</p></div>:null}
function Links({value}:{value:string}){return lines(value).map((x,i)=>/^https:\/\//i.test(x)?<a key={i} target="_blank" rel="noopener noreferrer" href={x}>{x}</a>:<p key={i}>{x}</p>)}
function LessonLinks({value,label}:{value?:string,label?:string}){
 const nums=String(value||'').split(',').map(x=>Number(x.trim())).filter(n=>n>0&&n<=19)
 if(!nums.length)return null
 return <div className="aw-row">{label&&<strong>{label}</strong>}{nums.map((n,i)=><a key={i} className="fs-lesson-link" href={'#lesson/'+n}>Lesson {n}</a>)}</div>
}
function saveText(text:string){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.download='starter.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function readNote(projectId:string,stepId:string){
 try{return localStorage.getItem('jslab.project.notes.v1:'+projectId+':'+stepId)||''}catch{return ''}
}
function writeNote(projectId:string,stepId:string,value:string){
 try{localStorage.setItem('jslab.project.notes.v1:'+projectId+':'+stepId,value)}catch{}
}
function groupByPhase(steps:Step[]){
 const groups:{phase:string,items:{step:Step,index:number}[]}[]=[]
 for(let i=0;i<steps.length;i++){
  const s=steps[i],phase=String(s.phase||(s.extension?'Optional extensions':'Build steps'))
  const existing=groups.find(g=>g.phase===phase)
  if(existing)existing.items.push({step:s,index:i})
  else groups.push({phase,items:[{step:s,index:i}]})
 }
 return groups
}
function Workshop({a,w,visit,asset,admin}:{a:Project,w?:Work,visit?:(id:string,done:string[])=>void,asset:(f:Asset)=>React.ReactNode,admin?:boolean}){
 const b=a.brief,steps=allowed(a),[current,set]=useState(''),[local,mark]=useState<string[]>([])
 const done=w?.done||local,idx=steps.findIndex(s=>s.id===current),s=steps[idx]
 const info=progress(a,w||{done,attempts:[]} as unknown as Work)
 const fullstack=isFullstackPreview(b.preview)
 const hasPhases=steps.some(t=>typeof t.phase==='string'&&t.phase.trim())
 const [note,setNote]=useState('')
 useEffect(()=>{if(s)setNote(readNote(a.id,s.id))},[a.id,s?.id])
 function go(id:string,next=done){
  set(id);mark(next);visit?.(id,next)
 }
 const resume=steps.find(t=>t.id===w?.current_step)||steps.find(t=>!done.includes(t.id))||steps[0]
 const stepLabel=(t:Step,i:number)=>t.extension?'Optional':fullstack?'Step '+String(i+1).padStart(2,'0'):'Step '+i
 const phaseGroups=hasPhases?groupByPhase(steps):null
 return <><h2>{b.title}</h2>
 <p>{[b.collection,b.difficulty,b.technologies,'Self-paced'].filter(Boolean).join(' · ')}</p>
 <div className="aw-row"><progress max="100" value={info.percent}/><strong>{a.brief.steps.filter(t=>!t.extension&&done.includes(t.id)).length} / {a.brief.steps.filter(t=>!t.extension).length} milestones · {info.percent}%</strong></div>
 {!s&&<Kit key={a.revision} b={b} url={a.files.some(f=>f.kit)?endpoint+'?id='+a.id+'&file='+encodeURIComponent(a.files.find(f=>f.kit)!.key):undefined}/>}
 {!s?<div className="aw-grid"><div><p>{b.description}</p><Text label="What you’ll learn" value={b.objectives}/><Text label="What you already know" value={b.prerequisites}/>
 {resume&&<button type="button" className="button primary" onClick={()=>go(resume.id)}>{w?.current_step||done.length?'Continue project':'Start project'} <ArrowRight size={16}/></button>}
 <Text label="Tools" value={b.software}/><Text label="Project folder" value={b.folder}/><Links value={b.cover}/></div>
 <div><h3>Preview expected final result</h3>{/^https:\/\//i.test(b.finalImage)&&<img loading="lazy" referrerPolicy="no-referrer" src={b.finalImage} alt="Expected result"/>}
 {b.preview?<DesignReference preview={b.preview}/>:null}
 {b.preview!=='edutrack'&&<><Text label="Your goal" value={b.expected}/><Links value={b.design}/></>}</div></div>:
 <div className="workshop"><details className="road" open={window.innerWidth>760}><summary>Project roadmap</summary>
 {phaseGroups?phaseGroups.map(g=>{
  const phaseDone=g.items.filter(({step:t})=>done.includes(t.id)).length
  return <div key={g.phase} className="fs-phase-group">
   <div className="fs-phase-title"><span>{g.phase}</span><small>{phaseDone}/{g.items.length}</small></div>
   {g.items.map(({step:t,index:i})=><button type="button" key={t.id} aria-current={t.id===current?'step':undefined} onClick={()=>go(t.id)}>{done.includes(t.id)?<Check size={14}/>:t.extension?'＋':String(i+1).padStart(2,'0')} {t.title}</button>)}
  </div>
 }):steps.map((t,i)=><button type="button" key={t.id} aria-current={t.id===current?'step':undefined} onClick={()=>go(t.id)}>{done.includes(t.id)?<Check size={14}/>:t.extension?'＋':i} {t.title}</button>)}
 </details>
 <article key={s.id}><button type="button" className="button secondary" onClick={()=>set('')}>Project overview</button>
 {s.phase&&<p className="fs-phase-badge">{String(s.phase)}</p>}
 <h2>{stepLabel(s,idx)} · {s.title}</h2>
 <strong>{fullstack?(s.target||'Guided task'):'Open script.js · TODO '+idx}</strong>{!fullstack&&<p>{s.target}</p>}
 {idx===0&&(fullstack||b.architecture)&&<ArchitectureDiagram text={b.architecture}/>}
 <Text label="Input" value={s.input||b.sample}/><Text label="Understand" value={s.why}/><Text label="Concepts" value={s.concepts}/>
 {s.example&&<details open={fullstack}><summary>Small syntax example</summary><pre tabIndex={0}><code>{s.example}</code></pre></details>}
 <Text label="Build it yourself" value={s.build}/><p>{s.instructions}</p>
 {idx===0&&b.preview&&<DesignReference preview={b.preview}/>}
 <Text label="Expected output" value={s.expected}/>
 {typeof s.video==='string'&&/^https:\/\//i.test(s.video)&&<div className="aw-row"><a target="_blank" rel="noopener noreferrer" href={s.video}>Watch teacher demonstration / reference ↗</a></div>}
 <LessonLinks value={typeof s.lessons==='string'?s.lessons:''} label="Related JS LAB lessons:"/>
 {a.files.filter(f=>f.step===s.id).map(asset)}
 {lines(s.hints).map((h,i)=><details key={i}><summary>Hint {i+1}</summary><p>{h}</p></details>)}
 <Text label="How to test" value={s.test||s.check}/><Text label="Common mistakes & debugging" value={s.mistakes}/><Text label="Can you explain it?" value={s.question}/>
 {lines(s.check).map((x,i)=><label className="aw-check" key={i}><input type="checkbox" defaultChecked={done.includes(s.id)}/><span>{x}</span></label>)}
 <PhaseCheck raw={typeof s.quiz==='string'?s.quiz:''} stepId={s.id}/>
 <label htmlFor={'note-'+s.id}>Personal notes for this step (saved on this device)
  <textarea id={'note-'+s.id} rows={2} placeholder="Write reminders, commands, or questions to ask your teacher..." value={note} onChange={e=>{setNote(e.target.value);writeNote(a.id,s.id,e.target.value)}}/>
 </label>
 <div className="aw-row"><button type="button" className="button secondary" disabled={!idx} onClick={()=>go(steps[idx-1].id)}>Previous</button>
 <button type="button" className="button primary" onClick={()=>go(s.id,done.includes(s.id)?done.filter(x=>x!==s.id):[...done,s.id])}>{done.includes(s.id)?'✓ Complete · Undo':'Mark as complete'}</button>
 {steps[idx+1]&&<button type="button" className="button secondary" onClick={()=>go(steps[idx+1].id)}>Next →</button>}</div>
 </article></div>}
 {!s&&(fullstack||b.architecture)&&<ArchitectureDiagram text={b.architecture}/>}
 {info.complete&&<p role="status">You built it! Show someone how it works, or submit your project for teacher feedback below.</p>}
 <details open={!!s&&idx===6&&!fullstack}><summary>Project resources, setup & troubleshooting</summary>
 <Text label="Sample data" value={b.sample}/>
 <Text label="Common errors & debugging guide" value={b.troubleshooting}/>
 <Text label="Optional improvements" value={b.improvements}/>
 <Links value={b.design}/><Links value={b.links}/>
 <LessonLinks value={b.lessons} label="Related JS LAB chapters:"/>
 {b.starter&&<button type="button" className="button secondary" onClick={()=>saveText(b.starter)}>Download starter</button>}{a.files.filter(f=>!f.step&&!f.kit).map(asset)}</details>
 {a.solution&&<details><summary>{admin?'Private teacher reference solution (never shown to students unless released)':'Teacher’s solution'}</summary><pre tabIndex={0}><code>{a.solution}</code></pre></details>}</>
}
function Wizard({initial,students,save,close}:{initial:Project,students:Data['students'],save:(a:Project)=>void,close:()=>void}){
 const [a,set]=useState(initial),[page,show]=useState(initial.publishNow?4:0),[preview,toggle]=useState(false)
 const b=a.brief,steps=b.steps
 function update(values:Partial<Brief>){set({...a,brief:{...b,...values}})}
 function inputs(labels:Record<string,string>,target:Brief|Step,change:(v:Record<string,string>)=>void){
 return Object.entries(labels).map(([key,label])=><label key={key}>{label}<textarea rows={['title','difficulty','technologies','sequence','phase','video','lessons','collection','prerequisiteProject'].includes(key)?1:3} maxLength={key==='title'?180:10000} value={String(target[key]||'')} onChange={e=>change({[key]:e.target.value})}/></label>)
 }
 function append(extension=false){update({steps:[...steps,{id:crypto.randomUUID(),title:'',extension,unlocked:false}]});show(2)}
 return <article><strong>{page+1} / 5 · {names[page]}</strong><div className="aw-row">{names.map((name,i)=><button type="button" key={name} className={'button '+(page===i?'primary':'secondary')} onClick={()=>show(i)}>{name}</button>)}</div>
 {page===0&&<>{inputs(basics,b,update)}<label className="aw-check"><input type="checkbox" checked={b.lockPrerequisite==='true'} onChange={e=>update({lockPrerequisite:e.target.checked?'true':'false'})}/>Require completion of recommended prior project before students can open this project (off by default)</label></>}
 {page===1&&inputs(prep,b,update)}
 {page===2&&<>{steps.map((s,i)=>{
 function patch(v:Partial<Step>){update({steps:steps.map(t=>t===s?{...s,...v}:t)})}
 function move(delta:number){const copy=[...steps];copy.splice(i,1);copy.splice(i+delta,0,s);update({steps:copy})}
 return <details key={s.id}><summary>{s.extension?'Extension':i+1} · {s.phase?s.phase+' · ':''}{s.title||'Untitled step'}</summary>
 {inputs({phase:'Phase heading · optional',title:'Step title',instructions:'Instructions'},s,patch)}
 <details><summary>Teaching notes, hints, video, lessons & checklist</summary>{inputs(Object.fromEntries(Object.entries(stepFields).filter(([k])=>!['phase','title','instructions'].includes(k))),s,patch)}</details>
 {s.extension&&<label className="aw-check"><input type="checkbox" checked={!!s.unlocked} onChange={e=>patch({unlocked:e.target.checked})}/>Unlock optional phase</label>}
 <div className="aw-row"><button type="button" disabled={!i} onClick={()=>move(-1)}>↑ Move up</button><button type="button" disabled={i===steps.length-1} onClick={()=>move(1)}>↓ Move down</button>
 <button type="button" onClick={()=>update({steps:[...steps.slice(0,i+1),{...s,id:crypto.randomUUID()},...steps.slice(i+1)]})}>Duplicate</button>
 <button type="button" onClick={()=>update({steps:steps.filter(t=>t!==s)})}>Remove step</button></div></details>})}
 <div className="aw-row"><button type="button" className="button secondary" onClick={()=>append()}>+ Build step</button><button type="button" onClick={()=>append(true)}>+ Future phase</button></div></>}
 {page===3&&<>{inputs(resources,b,update)}<p>After saving, use Attachments to add files to the project or an individual step.</p><details><summary>Private teacher solution</summary><textarea rows={8} value={a.solution} onChange={e=>set({...a,solution:e.target.value,released:false})}/></details></>}
 {page===4&&<><h2>{b.title}</h2><button type="button" className="button secondary" onClick={()=>toggle(!preview)}>{preview?'Close preview':'Preview as student'}</button>
 {preview&&<Workshop a={{...a,solution:''}} asset={f=><p key={f.key}>{f.name}</p>}/>}
 <label className="aw-check"><input type="checkbox" checked={a.audience===null} onChange={e=>set({...a,audience:e.target.checked?null:[]})}/>All students, including future enrollments</label>
 {a.audience&&students.map(s=><label className="aw-check" key={s.id}><input type="checkbox" checked={a.audience!.includes(s.id)} onChange={e=>set({...a,audience:e.target.checked?[...a.audience!,s.id]:a.audience!.filter(x=>x!==s.id)})}/>{s.name} · {s.email}</label>)}
 <button type="button" onClick={()=>append(true)}>+ Future phase</button></>}
 <div className="aw-row"><button type="button" onClick={close}>Cancel</button>{page>0&&<button type="button" onClick={()=>show(page-1)}>Back</button>}
 <button type="button" className="button secondary" disabled={!b.title.trim()} onClick={()=>save(a)}>{a.state==='draft'?'Save draft':'Save changes'}</button>
 {page===4&&<p role="status">{a.audience?.length===0?'Choose students or All students before publishing.':!b.title.trim()||!steps.some(s=>!s.extension)||steps.some(s=>!s.title.trim())?'Enter a project title and name every step, including at least one core step.':'Publishing makes this visible to eligible recipients.'}</p>}
 {page<4?<button type="button" className="button primary" onClick={()=>show(page+1)}>Next →</button>:<button type="button" className="button primary" disabled={!b.title.trim()||!steps.some(s=>!s.extension)||steps.some(s=>!s.title.trim())||a.audience?.length===0} onClick={()=>save({...a,state:'published'})}>Publish Assignment</button>}</div></article>
}
export default function Assignments(){
 const member=useMember()!,admin=member.role==='admin'
 const [data,set]=useState<Data>({items:[],students:[],work:[]})
 const [editor,edit]=useState<Project|null>(null),[selected,select]=useState(''),[busy,wait]=useState(true),[error,fail]=useState(''),[filter,filterBy]=useState('All')
 async function run(body?:Record<string,unknown>,file?:File){
  wait(true);fail('')
  try{
   if(body){
    let result:{id?:string}
    if(file?.size){
     if(file.size>8388608)throw Error('Choose a file up to 8 MB.')
     const response=await fetch(endpoint,{method:'POST',headers:{...uploadHeaders(),'Content-Type':'application/octet-stream','X-Project':encodeURIComponent(JSON.stringify({...body,filename:file.name}))},body:file})
     result=await protectedJson(response)
    }else result=await privateApi(endpoint,body)
    if(body.cmd==='create'&&body.state==='published'&&result.id)await privateApi(endpoint,{...body,id:result.id,revision:1,cmd:'save'})
    if(body.cmd!=='seed_v3'&&result.id)select(result.id)
    edit(null);filterBy('All')
   }
   const fresh=await privateApi<Data>(endpoint,{cmd:'list'})
   set({...fresh,items:fresh.items.map(x=>({...x,brief:guide(x.brief)}))})
  }catch(e){fail(e instanceof Error?e.message:'Unable to save. Refresh and retry.')}
  finally{wait(false)}
 }
 useEffect(()=>{void run()},[])
 function work(a:Project,id=member.id){return data.work.find(w=>w.assignment===a.id&&w.student===id)}
 function roster(a:Project){return data.students.filter(s=>!a.audience||a.audience.includes(s.id)||work(a,s.id))}
 function asset(a:Project,f:Asset){return <a key={f.key} className="button secondary" href={endpoint+'?id='+a.id+'&file='+encodeURIComponent(f.key)}><Download size={15}/>{f.name}</a>}
 function isLocked(a:Project){
  if(admin||a.brief.lockPrerequisite!=='true'||!a.brief.prerequisiteProject)return false
  const prereq=data.items.find(x=>x.brief.title===a.brief.prerequisiteProject)
  if(!prereq)return false
  return !progress(prereq,work(prereq)).complete
 }
 function review(a:Project,id:string){
 const w=work(a,id),last=w?.attempts.at(-1),base={id:a.id,revision:a.revision,version:w?.revision||1}
 const info=progress(a,w)
 return <div className="aw-work"><strong>{info.status} · {info.percent}% of milestones</strong>
 {admin&&allowed(a).map(s=><p key={s.id}>{w?.done.includes(s.id)?'✓':'○'} {s.title}{w?.current_step===s.id?' · Current':''}</p>)}
 {w?.attempts.map((t,i)=><article key={t.sent}><h3>Review request {i+1} · {new Date(t.sent).toLocaleString()}</h3>
 {[t.repo,t.demo].map((url,j)=>url&&<Links key={j} value={url}/>)}{t.file&&asset(a,t.file)}
 {[...(t.history||[]),t.review].map((r,j)=>r&&<div key={j}><b>{r.retry?'Needs improvement':'Completed'}</b><p>{r.feedback}</p>{Object.entries(feedback).map(([k,label])=><Text key={k} label={label} value={r[k as keyof Review]}/>)}{r.file&&asset(a,r.file)}</div>)}
 {admin&&t===last&&<form key={w.revision} onSubmit={e=>{
 e.preventDefault();const f=new FormData(e.currentTarget)
 run({...base,cmd:'review',student:id,...Object.fromEntries(Object.keys(feedback).map(k=>[k,f.get(k)])),retry:(e.nativeEvent as SubmitEvent).submitter?.id==='improve'},f.get('file') as File)
 }}>{Object.entries(feedback).map(([k,title])=><label key={k}>{title}<textarea name={k} maxLength={1500}/></label>)}
 <label>Feedback file<input type="file" name="file" accept=".zip,.pdf,.jpg,.jpeg,.png"/></label>
 <div className="aw-row"><button id="improve" className="button secondary">Request improvement</button><button className="button primary">Mark as completed</button></div></form>}</article>)}
 {!admin&&(!last||last.review?.retry)&&<details><summary>{last?'Send an improvement':'Submit completed project · optional'}</summary><form onSubmit={e=>{
 e.preventDefault();const f=new FormData(e.currentTarget)
 run({...base,cmd:'submit',request:true,repo:f.get('repo'),demo:f.get('demo')},f.get('file') as File)
 }}><p>Exclude backend/node_modules and backend/.env (keep .env.example), ZIP the finished folder and attach it here, or share screenshots or a GitHub link for teacher feedback.</p><label>Screenshot or source ZIP · optional, up to 8 MB<input type="file" name="file" accept=".zip,.png,.jpg,.jpeg"/></label>
 <details><summary>Optional links</summary><label>GitHub repository<input name="repo" type="url" placeholder="https://github.com/name/project"/></label><label>Live site<input name="demo" type="url"/></label></details>
 <button className="button primary">Ready for review</button></form></details>}</div>
 }
 const a=data.items.find(x=>x.id===selected)
 const list=data.items.filter(x=>filter==='All'||filter===(admin?x.state:progress(x,work(x)).status))
 const v3Items=list.filter(x=>x.brief.collection).sort((x,y)=>(Number(x.brief.sequence)||99)-(Number(y.brief.sequence)||99))
 const otherItems=list.filter(x=>!x.brief.collection)
 const missingV3Count=5-data.items.filter(x=>isFullstackPreview(x.brief.preview)).length
 const w=a&&work(a)
 const renderCard=(x:Project)=>{
  const locked=isLocked(x)
  const coreCount=x.brief.steps.filter(s=>!s.extension).length
  return <button type="button" className={'aw-card'+(locked?' aw-locked':'')} key={x.id} disabled={locked} onClick={()=>select(x.id)}>
   <div className="aw-card-top">
    <b>{admin?x.state:progress(x,work(x)).status}</b>
    {x.brief.sequence&&<span className="fs-seq-pill">Set {x.brief.sequence}</span>}
   </div>
   <h2>{locked&&<Lock size={16}/>} {x.brief.title}</h2>
   <p>{x.brief.description}</p>
   <small>{x.brief.difficulty} · {coreCount} steps</small>
   {locked&&<small className="fs-lock-note">Complete {x.brief.prerequisiteProject} to unlock.</small>}
   {!admin&&<progress max="100" value={progress(x,work(x)).percent}/>}
  </button>
 }
 return <section className="aw"><div className="aw-row"><ListChecks/><h1>{admin?'Manage Assignments':'Projects & Assignments'}</h1></div>
 {error&&<p role="alert">{error}</p>}
 <fieldset disabled={busy}>{editor?<Wizard initial={editor} students={data.students} close={()=>edit(null)} save={v=>run({...v,cmd:v.id?'save':'create'})}/>:a?<><div className="aw-row"><button type="button" className="button secondary" onClick={()=>select('')}>← All projects</button><button type="button" onClick={()=>run()}>Refresh</button>
 {admin&&<><b>{a.state}</b><button type="button" className="button primary" onClick={()=>edit(a)}>Edit project</button>
 <button type="button" onClick={()=>run({...a,cmd:'create',state:'draft',copy:a.id,audience:[],brief:{...a.brief,title:a.brief.title.slice(0,170)+' (copy)'}})}>Duplicate</button>
 {a.state!=='draft'&&<button type="button" onClick={()=>run({...a,cmd:'save',state:'draft'})}>{a.state==='published'?'Unpublish':'Restore draft'}</button>}
 {a.state!=='archived'&&<button type="button" onClick={()=>run({...a,cmd:'save',state:'archived'})}>Archive</button>}
 {a.solution&&<button type="button" onClick={()=>run({...a,cmd:'save',released:!a.released})}>{a.released?'Hide solution':'Release after an attempt'}</button>}</>}</div>
 {admin&&<>{a.state==='draft'&&<button type="button" className="button primary" onClick={()=>edit({...a,publishNow:true})}>Publish Assignment → Choose students</button>}
 <KitEditor key={a.id+a.revision} save={file=>run({cmd:'attach',kit:true,id:a.id,revision:a.revision},file)}/>
 <details><summary>Attachments · up to 8 MB each</summary><form onSubmit={e=>{
 e.preventDefault();const f=new FormData(e.currentTarget);run({cmd:'attach',step:f.get('step'),id:a.id,revision:a.revision},f.get('file') as File);e.currentTarget.reset()
 }}><select name="step" aria-label="Attachment location"><option value="">Entire project</option>{a.brief.steps.map(s=><option key={s.id} value={s.id}>{s.title}</option>)}</select>
 <input required type="file" name="file" accept=".pdf,.zip,.png,.jpg,.jpeg"/><button>Attach</button></form>
 {a.files.map(f=><div className="aw-row" key={f.key}>{asset(a,f)}<button type="button" onClick={()=>run({...a,cmd:'save',remove:f.key})}>Remove</button></div>)}</details>
 <h2>Student progress</h2>{roster(a).map(s=><details key={s.id}><summary>{s.name} · {s.email} · {progress(a,work(a,s.id)).status}</summary>{review(a,s.id)}</details>)}</>}
 <Workshop key={a.id} a={a} admin={admin} asset={f=>asset(a,f)} w={w} visit={admin?undefined:(current,done)=>run({cmd:'progress',id:a.id,revision:a.revision,version:w?.revision||1,current,done})}/>
 {!admin&&review(a,member.id)}</>:<>
 <div className="aw-row"><select aria-label="Filter projects" value={filter} onChange={e=>filterBy(e.target.value)}>{['All',...(admin?['draft','published','archived']:statuses)].map(x=><option key={x}>{x}</option>)}</select><button type="button" onClick={()=>run()}>Refresh</button>
 {admin&&<button type="button" className="button primary" onClick={()=>edit({id:'',brief:{title:'',steps:[]},state:'draft',solution:'',released:false,files:[],revision:1,audience:[]})}><Plus size={16}/>New project</button>}
 {admin&&missingV3Count>0&&<button type="button" className="button secondary" onClick={()=>run({cmd:'seed_v3'})}><Sparkles size={16}/>Seed V3 Full-Stack Drafts ({missingV3Count} missing)</button>}</div>
 {!busy&&!list.length&&<p>{filter==='All'&&!admin?'No published projects are assigned to you yet. Ask your teacher to check the audience.':'No projects in this view.'}</p>}
 {otherItems.length>0&&<div className="aw-grid">{otherItems.map(renderCard)}</div>}
 {v3Items.length>0&&<section className="fs-collection" aria-label="Intermediate Full-Stack Web Development collection">
  <div className="fs-collection-head">
   <h2>Intermediate Full-Stack Web Development — Set 1 to Set 5</h2>
   <p>Recommended path: 1. Personal Portfolio → 2. Library Management → 3. Local Library → 4. School Website → 5. Inventory Management. Every project is self-contained and includes full Node.js & MySQL setup steps.</p>
  </div>
  <div className="aw-grid">{v3Items.map(renderCard)}</div>
 </section>}
 </>}</fieldset>{busy&&<p role="status">Syncing…</p>}</section>
}
