import {useState,useEffect} from 'react'
import {ListChecks,Download,Plus} from 'lucide-react'
import {useMember} from './access/PrivateGate'
import {privateApi,uploadHeaders} from './access/session'
import {protectedJson} from './access/http.mjs'
import './assignments.css'

const endpoint='/api/assignments'
const labels={title:'Project title',description:'Description & technologies',difficulty:'Difficulty',duration:'Estimated duration',objectives:'Learning objectives',prerequisites:'Prerequisites',requirements:'Requirements',milestones:'Milestones · one per line',sample:'Sample input',expected:'Expected output',design:'Design references',rubric:'Evaluation rubric',hints:'Progressive hints · one per line',starter:'Starter code',phases:'Additional phases'}
type Brief=Record<keyof typeof labels,string>&{marks:number,deadline:string}
type Asset={name:string,key:string}
type Project={id:string,brief:Brief,files:Asset[],state:string,solution:string,released:boolean,audience:string[]|null,revision:number}
type Attempt={repo:string,demo:string,file?:Asset,sent:string,due:string,rubric:string,review?:{score:number,feedback:string,retry:boolean}}
type Work={assignment:string,student:string,revision:number,done:string[],attempts:Attempt[]}
type Data={items:Project[],students:{id:string,name:string,email:string,status:string}[],work:Work[]}
const fields=Object.keys(labels) as (keyof typeof labels)[]
const lines=(s:string)=>[...new Set((s||'').split('\n').filter(x=>x.trim()))]
const date=(s:string)=>s?new Date(s).toLocaleString():'No deadline'
function download(name:string,text:string){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}))
 a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function situation(a:Project,w?:Work){
 const last=w?.attempts.at(-1)
 const open=!last||last.review?.retry
 const late=open&&Date.parse(a.brief.deadline)<Date.now()
 const steps=lines(a.brief.milestones)
 const done=steps.filter(s=>w?.done.includes(s))
 const status=last?.review?.retry?'Resubmission requested':last?.review?'Graded':last?'Submitted':done.length?'In progress':'Assigned'
 return {open,late,status,steps,done}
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
    select(result.id);edit(null);filterBy('All')
   }
   set(await privateApi<Data>(endpoint,{cmd:'list'}))
  }catch(e){fail(e instanceof Error?e.message:'Unable to save. Refresh and retry.')}
  finally{wait(false)}
 }
 useEffect(()=>{void run()},[])
 function work(a:Project,id=member.id){return data.work.find(w=>w.assignment===a.id&&w.student===id)}
 function roster(a:Project){return data.students.filter(s=>!a.audience||a.audience.includes(s.id)||work(a,s.id))}
 function asset(a:Project,f:Asset){return <a key={f.key} className="button secondary" href={endpoint+'?id='+a.id+'&file='+encodeURIComponent(f.key)}><Download size={15}/>{f.name}</a>}
 function review(a:Project,id:string){
  const w=work(a,id),{done,steps,status,late,open}=situation(a,w)
  const base={id:a.id,revision:a.revision,version:w?.revision||1}
  return <div className="aw-work" key={id}>
   <strong>{status}{late?' · Overdue':''} · {done.length}/{steps.length} milestones</strong>
   {steps.map(s=><label className="aw-check" key={s}><input type="checkbox" checked={done.includes(s)} disabled={admin||!open} onChange={e=>run({...base,cmd:'progress',done:e.target.checked?[...done,s]:done.filter(d=>d!==s)})}/>{s}</label>)}
   {w?.attempts.map((t,i)=><article key={t.sent}>
    <h3>Attempt {i+1} · {date(t.sent)} {Date.parse(t.sent)>Date.parse(t.due)?'· Late':''}</h3>
    {[t.repo,t.demo].map((url,j)=>url&&<a key={j} href={url} target="_blank" rel="noopener noreferrer">{url}</a>)}{t.file&&asset(a,t.file)}
    {t.rubric&&<details><summary>Rubric at submission</summary><p>{t.rubric}</p></details>}
    {t.review&&<><b>{t.review.score} / {a.brief.marks} marks {t.review.retry?'· Please resubmit':''}</b><p>{t.review.feedback}</p></>}
    {admin&&i===w.attempts.length-1&&<form key={w.revision} onSubmit={e=>{
     e.preventDefault();const f=new FormData(e.currentTarget)
     run({...base,cmd:'review',student:id,score:Number(f.get('score')),feedback:f.get('feedback'),retry:f.has('retry')})
    }}><label>Marks out of {a.brief.marks}<input name="score" type="number" required min="0" max={a.brief.marks} defaultValue={t.review?.score}/></label>
    <label>Feedback<textarea name="feedback" maxLength={5000} required defaultValue={t.review?.feedback}/></label>
    <label className="aw-check"><input type="checkbox" name="retry" defaultChecked={t.review?.retry}/>Request resubmission</label><button className="button primary">Save review</button></form>}
   </article>)}
   {!admin&&open&&<form onSubmit={e=>{
    e.preventDefault();const f=new FormData(e.currentTarget),file=f.get('zip') as File
    if(!file.size&&!f.get('repo')&&!f.get('demo'))return fail('Add a GitHub repository, live URL or ZIP.')
    run({...base,cmd:'submit',repo:f.get('repo'),demo:f.get('demo')},file)
   }}><h3>{w?.attempts.length?'Resubmit work':'Submit your work'}</h3><p>Choose at least one. Use HTTPS links. {late?'Late submissions are recorded.':''}</p>
   <label>GitHub repository<input type="url" name="repo" pattern="https://github.com/.+/.+" placeholder="https://github.com/name/project" maxLength={1500}/></label>
   <label>Live deployment<input type="url" name="demo" pattern="https://.+" maxLength={1500}/></label>
   <label>Project ZIP · up to 8 MB<input name="zip" type="file" accept=".zip"/></label><button className="button primary">Submit project</button></form>}
  </div>
 }
 const list=data.items.filter(a=>{
  const s=situation(a,work(a))
  return filter==='All'||(admin?a.state===filter:filter==='Overdue'?s.late:s.status===filter)
 })
 const a=data.items.find(x=>x.id===selected)
 return <section className="aw"><div className="aw-row"><ListChecks/><h1>{admin?'Manage Assignments':'Projects & Assignments'}</h1></div>
 {error&&<p role="alert">{error}</p>}
 <fieldset disabled={busy}>
 {editor?<form onSubmit={e=>{
  e.preventDefault();const f=new FormData(e.currentTarget)
  const brief=Object.fromEntries(fields.map(k=>[k,String(f.get(k)).trim()]))
  const deadline=String(f.get('deadline'))
  if(editor.audience&&!editor.audience.length)return fail('Select students or choose all students.')
  run({...editor,cmd:editor.id?'save':'create',brief:{...brief,marks:Number(f.get('marks')),deadline:deadline?new Date(deadline).toISOString():''},solution:f.get('solution')})
 }}>
 <h2>{editor.id?'Edit project':'New draft'}</h2>
 <div className="aw-grid">{fields.map(k=><label key={k}>{labels[k]}{['title','difficulty','duration'].includes(k)?<input name={k} required={k==='title'} maxLength={180} defaultValue={editor.brief[k]}/>:<textarea name={k} rows={4} defaultValue={editor.brief[k]}/>}</label>)}
 <label>Maximum marks<input type="number" name="marks" min="1" max="100000" required defaultValue={editor.brief.marks}/></label>
 <label>Deadline · local time<input type="datetime-local" name="deadline" defaultValue={editor.brief.deadline?new Date(Date.parse(editor.brief.deadline)-new Date(editor.brief.deadline).getTimezoneOffset()*60000).toISOString().slice(0,16):''}/></label></div>
 <label>Solution · {editor.released?'released to students':'private until released'}<textarea rows={6} name="solution" defaultValue={editor.solution}/></label>
 <label className="aw-check"><input type="checkbox" checked={!editor.audience} onChange={e=>edit({...editor,audience:e.target.checked?null:[]})}/>All students, including future enrollments</label>
 {editor.audience&&data.students.map(s=><label className="aw-check" key={s.id}><input type="checkbox" checked={editor.audience!.includes(s.id)} onChange={e=>edit({...editor,audience:e.target.checked?[...editor.audience!,s.id]:editor.audience!.filter(x=>x!==s.id)})}/>{s.name} · {s.email} · {s.status}</label>)}
 <p>Add PDF instructions and starter ZIPs after saving.</p><div className="aw-row"><button className="button primary">Save {editor.state}</button><button type="button" className="button secondary" onClick={()=>{edit(null);fail('')}}>Cancel</button></div>
 </form>:a?<><div className="aw-row"><button className="button secondary" onClick={()=>select('')}>← All projects</button><button className="button secondary" onClick={()=>run()}>Refresh</button></div>
 <h2>{a.brief.title}</h2><p>{admin?a.state+' · ':''}{a.brief.difficulty} · {a.brief.duration} · {a.brief.marks} marks · {date(a.brief.deadline)}</p>
 {admin&&<div className="aw-row">
 <button className="button secondary" onClick={()=>edit(a)}>Edit</button>
 <button className="button secondary" onClick={()=>run({...a,cmd:'create',copy:a.id,brief:{...a.brief,title:a.brief.title.slice(0,170)+' (copy)'}})}>Duplicate</button>
 {['draft','published','archived'].filter(x=>x!==a.state).map(state=><button key={state} className={'button '+(state==='published'?'primary':'secondary')} onClick={()=>run({...a,cmd:'save',state})}>{state==='published'?'Publish':state==='archived'?'Archive':a.state==='published'?'Unpublish':'Restore draft'}</button>)}
 {a.solution&&<button className="button secondary" onClick={()=>run({...a,cmd:'save',released:!a.released})}>{a.released?'Hide solution':'Release solution'}</button>}
 </div>}
 <article>{fields.filter(k=>!['title','duration','difficulty','milestones','hints','starter'].includes(k)&&a.brief[k]).map(k=><div key={k}><h3>{labels[k]}</h3><p>{a.brief[k]}</p></div>)}
 {lines(a.brief.hints).map((h,i)=><details key={h}><summary>Hint {i+1}</summary><p>{h}</p></details>)}
 <div className="aw-row"><button className="button secondary" onClick={()=>download('instructions.txt',[...fields.map(k=>labels[k]+'\n'+a.brief[k]),date(a.brief.deadline),a.brief.marks+' marks'].join('\n\n'))}>Download instructions</button>
 {a.brief.starter&&<button className="button secondary" onClick={()=>download('starter.txt',a.brief.starter)}>Download starter code</button>}</div>
 {a.files.map(f=><div className="aw-row" key={f.key}>{asset(a,f)}{admin&&<button className="button secondary" onClick={()=>run({...a,cmd:'save',remove:f.key})}>Remove</button>}</div>)}
 {admin&&<label>Attach PDF or starter ZIP · 8 MB each<input type="file" accept=".pdf,.zip" onChange={e=>{const file=e.target.files?.[0];if(file)run({cmd:'attach',id:a.id,revision:a.revision},file);e.target.value=''}}/></label>}
 {a.solution&&<details><summary>{admin&&!a.released?'Private solution':'Released solution'}</summary><pre>{a.solution}</pre></details>}</article>
 {admin?<><h2>Student progress · {a.audience?'Selected students':'All students'}</h2>{roster(a).map(s=>{
 const w=work(a,s.id),state=situation(a,w)
 return <details key={s.id}><summary>{s.name} · {s.email} · {a.audience&&!a.audience.includes(s.id)?'Previously assigned':state.status} {state.late?'· Overdue':''} · {state.done.length}/{state.steps.length}</summary>{review(a,s.id)}</details>
 })}</>:review(a,member.id)}</>:<>
 <div className="aw-row"><select aria-label="Filter projects" value={filter} onChange={e=>filterBy(e.target.value)}>{(admin?['All','draft','published','archived']:['All','Assigned','In progress','Submitted','Graded','Resubmission requested','Overdue']).map(x=><option key={x}>{x}</option>)}</select>
 <button className="button secondary" onClick={()=>run()}>Refresh</button>
 {admin&&<button className="button primary" onClick={()=>edit({id:'',brief:{marks:100} as Brief,state:'draft',solution:'',released:false,files:[],revision:1,audience:null})}><Plus size={16}/>New assignment</button>}</div>
 {!list.length&&!busy&&<p>No projects in this view.</p>}
 <div className="aw-grid">{list.map(item=>{
 const s=situation(item,work(item)),assigned=roster(item).filter(x=>!item.audience||item.audience.includes(x.id))
 return <button className="aw-card" key={item.id} onClick={()=>select(item.id)}><b>{admin?item.state:s.status}{!admin&&s.late?' · Overdue':''}</b><h2>{item.brief.title}</h2><p>{item.brief.difficulty} · {item.brief.duration} · {item.brief.marks} marks</p>
 {admin?<p>{assigned.filter(x=>work(item,x.id)?.attempts.length).length} submitted · {item.state==='published'?assigned.filter(x=>situation(item,work(item,x.id)).late).length:0} overdue</p>:<progress max={s.steps.length||1} value={s.done.length}/>}
 <small>{date(item.brief.deadline)}</small></button>
 })}</div></>}
 </fieldset>{busy&&<p role="status">Syncing…</p>}</section>
}
