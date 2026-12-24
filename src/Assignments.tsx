import {Kit,KitEditor} from './StarterKit'
import {guide} from './starter.mjs'
import {useState,useEffect} from 'react'
import {ListChecks,Download,Plus,Check,ArrowRight} from 'lucide-react'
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
const basics={title:'Project title',description:'Short introduction',difficulty:'Difficulty',technologies:'Technologies',cover:'Cover or design reference · HTTPS link'}
const prep={prerequisites:'Required knowledge',objectives:'What students will learn',software:'Software',folder:'Folder structure',links:'Study materials · one HTTPS link per line'}
const resources={setup:'Setup instructions',tests:'Test cases and expected results',startImage:'Starter screenshot · HTTPS image URL',startPreview:'Custom starter preview description',finalImage:'Expected result · HTTPS image URL',design:'Design references',sample:'Sample data',starter:'Starter code',lessons:'Related lesson numbers · separated by commas',expected:'Final expected output'}
const stepFields={target:'File, selector or function',input:'Expected input',test:'How to test',title:'Step title',why:'Understand',concepts:'Concepts to recall',build:'What to build',instructions:'Instructions',example:'Small syntax example',expected:'Expected output',question:'Self-check questions',hints:'Hints · approach, concept, example on separate lines',mistakes:'Common mistakes',check:'Checklist · one item per line'}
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
function EduTrack(){
 return <div className="edu"><strong>◈ EduTrack</strong><h3>Asha · 10B · Roll 12</h3>
 <div className="stats">{['Total|425/500','Average|85','Percentage|85%','Grade|A'].map(x=><span key={x}>{x.split('|')[0]}<b>{x.split('|')[1]}</b></span>)}</div>
 {['Mathematics','Science','English','Computer Science','Social Science'].map((name,i)=><div className="subject" key={name}><span>{name}</span><progress value={[95,88,82,90,70][i]} max="100"/><span>{[95,88,82,90,70][i]} · {['A+','A','A','A+','B'][i]}</span><strong>Pass</strong></div>)}
 <p>Highest · Mathematics 95<br/>Lowest · Social Science 70</p><strong>✓ Overall Pass · Excellent work!</strong></div>
}
function Text({value,label}:{value:unknown,label:string}){return value?<div><h3>{label}</h3><p>{String(value)}</p></div>:null}
function Links({value}:{value:string}){return lines(value).map((x,i)=>/^https:\/\//i.test(x)?<a key={i} target="_blank" rel="noopener noreferrer" href={x}>{x}</a>:<p key={i}>{x}</p>)}
function saveText(text:string){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.download='starter.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function Workshop({a,w,visit,asset}:{a:Project,w?:Work,visit?:(id:string,done:string[])=>void,asset:(f:Asset)=>React.ReactNode}){
 const b=a.brief,steps=allowed(a),[current,set]=useState(''),[local,mark]=useState<string[]>([])
 const done=w?.done||local,idx=steps.findIndex(s=>s.id===current),s=steps[idx]
 const info=progress(a,w||{done,attempts:[]} as unknown as Work)
 function go(id:string,next=done){
  set(id);mark(next);visit?.(id,next)
 }
 const resume=steps.find(t=>t.id===w?.current_step)||steps.find(t=>!done.includes(t.id))||steps[0]
 return <><h2>{b.title}</h2><p>{[b.difficulty,b.technologies,'Self-paced'].filter(Boolean).join(' · ')}</p>
 <div className="aw-row"><progress max="100" value={info.percent}/><strong>{a.brief.steps.filter(t=>!t.extension&&done.includes(t.id)).length} / {a.brief.steps.filter(t=>!t.extension).length} steps · {info.percent}%</strong></div>
 {!s&&<Kit key={a.revision} b={b} url={a.files.some(f=>f.kit)?endpoint+'?id='+a.id+'&file='+encodeURIComponent(a.files.find(f=>f.kit)!.key):undefined}/>}
 {!s?<div className="aw-grid"><div><p>{b.description}</p><Text label="What you’ll learn" value={b.objectives}/><Text label="What you already know" value={b.prerequisites}/>
 {resume&&<button className="button primary" onClick={()=>go(resume.id)}>{w?.current_step||done.length?'Continue project':'Start project'} <ArrowRight size={16}/></button>}
 <Text label="Tools" value={b.software}/><Text label="Project folder" value={b.folder}/><Links value={b.cover}/></div>
 <div><h3>Preview expected final result</h3>{/^https:\/\//i.test(b.finalImage)&&<img loading="lazy" referrerPolicy="no-referrer" src={b.finalImage} alt="Expected result"/>}{b.preview==='edutrack'?<EduTrack/>:<><Text label="Your goal" value={b.expected}/><Links value={b.design}/></>}</div></div>:
 <div className="workshop"><details className="road" open={window.innerWidth>760}><summary>Project roadmap</summary>{steps.map((t,i)=><button key={t.id} aria-current={t.id===current?'step':undefined} onClick={()=>go(t.id)}>{done.includes(t.id)?<Check size={14}/>:t.extension?'＋':i} {t.title}</button>)}</details>
 <article key={s.id}><button className="button secondary" onClick={()=>set('')}>Project overview</button>
 <h2>{s.extension?'Optional': 'Step '+idx} · {s.title}</h2>
 <strong>Open script.js · TODO {idx}</strong><p>{s.target}</p>
 <Text label="Input" value={s.input||b.sample}/><Text label="Understand" value={s.why}/><Text label="Recall" value={s.concepts}/><Text label="Build it yourself" value={s.build}/><p>{s.instructions}</p>
 {s.example&&<details><summary>Small example</summary><pre>{s.example}</pre></details>}
 {idx===0&&b.preview==='edutrack'&&<EduTrack/>}
 <Text label="Compare your result" value={s.expected}/>
 {a.files.filter(f=>f.step===s.id).map(asset)}
 {lines(s.hints).map((h,i)=><details key={i}><summary>Hint {i+1}</summary><p>{h}</p></details>)}
 <Text label="How to test" value={s.test||s.check}/><Text label="Watch out for" value={s.mistakes}/><Text label="Can you explain it?" value={s.question}/>
 {lines(s.check).map((x,i)=><label className="aw-check" key={i}><input type="checkbox" defaultChecked={done.includes(s.id)}/>{x}</label>)}
 <div className="aw-row"><button className="button secondary" disabled={!idx} onClick={()=>go(steps[idx-1].id)}>Previous</button>
 <button className="button primary" onClick={()=>go(s.id,done.includes(s.id)?done.filter(x=>x!==s.id):[...done,s.id])}>{done.includes(s.id)?'✓ Complete · Undo':'Mark as complete'}</button>
 {steps[idx+1]&&<button className="button secondary" onClick={()=>go(steps[idx+1].id)}>Next →</button>}</div>
 </article></div>}
 {info.complete&&<p role="status">You built it! Show someone how it works, or ask for feedback below.</p>}
 <details open={!!s&&idx===6}><summary>Project resources</summary><Text label="Sample data" value={b.sample}/><Links value={b.design}/><Links value={b.links}/>
 {String(b.lessons||'').split(',').map((n,i)=>Number(n)>0&&Number(n)<=19?<a key={i} href={'#lesson/'+Number(n)}>Lesson {Number(n)}</a>:null)}
 {b.starter&&<button className="button secondary" onClick={()=>saveText(b.starter)}>Download starter</button>}{a.files.filter(f=>!f.step&&!f.kit).map(asset)}</details>
 {a.solution&&<details><summary>Teacher’s solution</summary><pre>{a.solution}</pre></details>}</>
}
function Wizard({initial,students,save,close}:{initial:Project,students:Data['students'],save:(a:Project)=>void,close:()=>void}){
 const [a,set]=useState(initial),[page,show]=useState(initial.publishNow?4:0),[preview,toggle]=useState(false)
 const b=a.brief,steps=b.steps
 function update(values:Partial<Brief>){set({...a,brief:{...b,...values}})}
 function inputs(labels:Record<string,string>,target:Brief|Step,change:(v:Record<string,string>)=>void){
 return Object.entries(labels).map(([key,label])=><label key={key}>{label}<textarea rows={['title','difficulty','technologies'].includes(key)?1:3} maxLength={key==='title'?180:10000} value={String(target[key]||'')} onChange={e=>change({[key]:e.target.value})}/></label>)
 }
 function append(extension=false){update({steps:[...steps,{id:crypto.randomUUID(),title:'',extension,unlocked:false}]});show(2)}
 return <article><strong>{page+1} / 5 · {names[page]}</strong><div className="aw-row">{names.map((name,i)=><button key={name} className={'button '+(page===i?'primary':'secondary')} onClick={()=>show(i)}>{name}</button>)}</div>
 {page===0&&inputs(basics,b,update)}{page===1&&inputs(prep,b,update)}
 {page===2&&<>{steps.map((s,i)=>{
 function patch(v:Partial<Step>){update({steps:steps.map(t=>t===s?{...s,...v}:t)})}
 function move(delta:number){const copy=[...steps];copy.splice(i,1);copy.splice(i+delta,0,s);update({steps:copy})}
 return <details key={s.id}><summary>{s.extension?'Extension':i} · {s.title||'Untitled step'}</summary>
 {inputs({title:'Step title',instructions:'Instructions'},s,patch)}
 <details><summary>Teaching notes, hints & checklist</summary>{inputs(Object.fromEntries(Object.entries(stepFields).filter(([k])=>!['title','instructions'].includes(k))),s,patch)}</details>
 {s.extension&&<label className="aw-check"><input type="checkbox" checked={!!s.unlocked} onChange={e=>patch({unlocked:e.target.checked})}/>Unlock optional phase</label>}
 <div className="aw-row"><button disabled={!i} onClick={()=>move(-1)}>↑ Move up</button><button disabled={i===steps.length-1} onClick={()=>move(1)}>↓ Move down</button>
 <button onClick={()=>update({steps:[...steps.slice(0,i+1),{...s,id:crypto.randomUUID()},...steps.slice(i+1)]})}>Duplicate</button>
 <button onClick={()=>update({steps:steps.filter(t=>t!==s)})}>Remove step</button></div></details>})}
 <div className="aw-row"><button className="button secondary" onClick={()=>append()}>+ Build step</button><button onClick={()=>append(true)}>+ Future phase</button></div></>}
 {page===3&&<>{inputs(resources,b,update)}<p>After saving, use Attachments to add files to the project or an individual step.</p><details><summary>Private teacher solution</summary><textarea rows={8} value={a.solution} onChange={e=>set({...a,solution:e.target.value,released:false})}/></details></>}
 {page===4&&<><h2>{b.title}</h2><button className="button secondary" onClick={()=>toggle(!preview)}>{preview?'Close preview':'Preview as student'}</button>
 {preview&&<Workshop a={{...a,solution:''}} asset={f=><p key={f.key}>{f.name}</p>}/>}
 <label className="aw-check"><input type="checkbox" checked={a.audience===null} onChange={e=>set({...a,audience:e.target.checked?null:[]})}/>All students, including future enrollments</label>
 {a.audience&&students.map(s=><label className="aw-check" key={s.id}><input type="checkbox" checked={a.audience!.includes(s.id)} onChange={e=>set({...a,audience:e.target.checked?[...a.audience!,s.id]:a.audience!.filter(x=>x!==s.id)})}/>{s.name} · {s.email}</label>)}
 <button onClick={()=>append(true)}>+ Future phase</button></>}
 <div className="aw-row"><button onClick={close}>Cancel</button>{page>0&&<button onClick={()=>show(page-1)}>Back</button>}
 <button className="button secondary" disabled={!b.title.trim()} onClick={()=>save(a)}>{a.state==='draft'?'Save draft':'Save changes'}</button>
 {page===4&&<p role="status">{a.audience?.length===0?'Choose students or All students before publishing.':!b.title.trim()||!steps.some(s=>!s.extension)||steps.some(s=>!s.title.trim())?'Enter a project title and name every step, including at least one core step.':'Publishing makes this visible to eligible recipients.'}</p>}
 {page<4?<button className="button primary" onClick={()=>show(page+1)}>Next →</button>:<button className="button primary" disabled={!b.title.trim()||!steps.some(s=>!s.extension)||steps.some(s=>!s.title.trim())||a.audience?.length===0} onClick={()=>save({...a,state:'published'})}>Publish Assignment</button>}</div></article>
}
export default function Assignments(){
 const member=useMember()!,admin=member.role==='admin'
 const [data,set]=useState<Data>({items:[],students:[],work:[]})
 const [editor,edit]=useState<Project|null>(null),[selected,select]=useState(''),[busy,wait]=useState(true),[error,fail]=useState(''),[filter,filterBy]=useState('All')
 async function run(body?:Record<string,unknown>,file?:File){
  wait(true);fail('')
  try{
   if(body){
    let result:{id:string}
    if(file?.size){
     if(file.size>8388608)throw Error('Choose a file up to 8 MB.')
     const response=await fetch(endpoint,{method:'POST',headers:{...uploadHeaders(),'Content-Type':'application/octet-stream','X-Project':encodeURIComponent(JSON.stringify({...body,filename:file.name}))},body:file})
     result=await protectedJson(response)
    }else result=await privateApi(endpoint,body)
    if(body.cmd==='create'&&body.state==='published')await privateApi(endpoint,{...body,id:result.id,revision:1,cmd:'save'})
    select(result.id);edit(null);filterBy('All')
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
 function review(a:Project,id:string){
 const w=work(a,id),last=w?.attempts.at(-1),base={id:a.id,revision:a.revision,version:w?.revision||1}
 const info=progress(a,w)
 return <div className="aw-work"><strong>{info.status} · {info.percent}% of steps</strong>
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
 }}><p>Restore the sample, ZIP the finished folder and attach it here, or share a screenshot or project link for feedback.</p><label>Screenshot or source ZIP · optional, up to 8 MB<input type="file" name="file" accept=".zip,.png,.jpg,.jpeg"/></label>
 <details><summary>Optional links</summary><label>GitHub repository<input name="repo" type="url" placeholder="https://github.com/name/project"/></label><label>Live site<input name="demo" type="url"/></label></details>
 <button className="button primary">Ready for review</button></form></details>}</div>
 }
 const a=data.items.find(x=>x.id===selected)
 const list=data.items.filter(x=>filter==='All'||filter===(admin?x.state:progress(x,work(x)).status))
 const w=a&&work(a)
 return <section className="aw"><div className="aw-row"><ListChecks/><h1>{admin?'Manage Assignments':'Projects & Assignments'}</h1></div>
 {error&&<p role="alert">{error}</p>}
 <fieldset disabled={busy}>{editor?<Wizard initial={editor} students={data.students} close={()=>edit(null)} save={v=>run({...v,cmd:v.id?'save':'create'})}/>:a?<><div className="aw-row"><button className="button secondary" onClick={()=>select('')}>← All projects</button><button onClick={()=>run()}>Refresh</button>
 {admin&&<><b>{a.state}</b><button className="button primary" onClick={()=>edit(a)}>Edit project</button>
 <button onClick={()=>run({...a,cmd:'create',state:'draft',copy:a.id,audience:[],brief:{...a.brief,title:a.brief.title.slice(0,170)+' (copy)'}})}>Duplicate</button>
 {a.state!=='draft'&&<button onClick={()=>run({...a,cmd:'save',state:'draft'})}>{a.state==='published'?'Unpublish':'Restore draft'}</button>}
 {a.state!=='archived'&&<button onClick={()=>run({...a,cmd:'save',state:'archived'})}>Archive</button>}
 {a.solution&&<button onClick={()=>run({...a,cmd:'save',released:!a.released})}>{a.released?'Hide solution':'Release after an attempt'}</button>}</>}</div>
 {admin&&<>{a.state==='draft'&&<button className="button primary" onClick={()=>edit({...a,publishNow:true})}>Publish Assignment → Choose students</button>}
 <KitEditor key={a.id+a.revision} save={file=>run({cmd:'attach',kit:true,id:a.id,revision:a.revision},file)}/>
 <details><summary>Attachments · up to 8 MB each</summary><form onSubmit={e=>{
 e.preventDefault();const f=new FormData(e.currentTarget);run({cmd:'attach',step:f.get('step'),id:a.id,revision:a.revision},f.get('file') as File);e.currentTarget.reset()
 }}><select name="step" aria-label="Attachment location"><option value="">Entire project</option>{a.brief.steps.map(s=><option key={s.id} value={s.id}>{s.title}</option>)}</select>
 <input required type="file" name="file" accept=".pdf,.zip,.png,.jpg,.jpeg"/><button>Attach</button></form>
 {a.files.map(f=><div className="aw-row" key={f.key}>{asset(a,f)}<button onClick={()=>run({...a,cmd:'save',remove:f.key})}>Remove</button></div>)}</details>
 <h2>Student progress</h2>{roster(a).map(s=><details key={s.id}><summary>{s.name} · {s.email} · {progress(a,work(a,s.id)).status}</summary>{review(a,s.id)}</details>)}</>}
 <Workshop key={a.id} a={admin?{...a,solution:''}:a} asset={f=>asset(a,f)} w={w} visit={admin?undefined:(current,done)=>run({cmd:'progress',id:a.id,revision:a.revision,version:w?.revision||1,current,done})}/>
 {!admin&&review(a,member.id)}</>:<>
 <div className="aw-row"><select aria-label="Filter projects" value={filter} onChange={e=>filterBy(e.target.value)}>{['All',...(admin?['draft','published','archived']:statuses)].map(x=><option key={x}>{x}</option>)}</select><button onClick={()=>run()}>Refresh</button>
 {admin&&<button className="button primary" onClick={()=>edit({id:'',brief:{title:'',steps:[]},state:'draft',solution:'',released:false,files:[],revision:1,audience:[]})}><Plus size={16}/>New project</button>}</div>
 {!busy&&!list.length&&<p>{filter==='All'&&!admin?'No published projects are assigned to you yet. Ask your teacher to check the audience.':'No projects in this view.'}</p>}
 <div className="aw-grid">{list.map(x=><button className="aw-card" key={x.id} onClick={()=>select(x.id)}><b>{admin?x.state:progress(x,work(x)).status}</b><h2>{x.brief.title}</h2><p>{x.brief.description}</p><small>{x.brief.difficulty} · {x.brief.steps.filter(s=>!s.extension).length} steps</small>{!admin&&<progress max="100" value={progress(x,work(x)).percent}/>}</button>)}</div></>}</fieldset>{busy&&<p role="status">Syncing…</p>}</section>
}
