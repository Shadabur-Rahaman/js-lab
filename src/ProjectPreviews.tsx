import {useState} from 'react'

export function EduTrack(){
 return <div className="edu"><strong>◈ EduTrack</strong><h3>Asha · 10B · Roll 12</h3>
 <div className="stats">{['Total|425/500','Average|85','Percentage|85%','Grade|A'].map(x=><span key={x}>{x.split('|')[0]}<b>{x.split('|')[1]}</b></span>)}</div>
 {['Mathematics','Science','English','Computer Science','Social Science'].map((name,i)=><div className="subject" key={name}><span>{name}</span><progress value={[95,88,82,90,70][i]} max="100"/><span>{[95,88,82,90,70][i]} · {['A+','A','A','A+','B'][i]}</span><strong>Pass</strong></div>)}
 <p>Highest · Mathematics 95<br/>Lowest · Social Science 70</p><strong>✓ Overall Pass · Excellent work!</strong></div>
}

export function ArchitectureDiagram({text}:{text?:string}){
 const hops=[
  ['Browser','HTML + CSS + JS'],
  ['JavaScript','Validate & fetch()'],
  ['HTTP Request','JSON (GET / POST)'],
  ['Node.js + Express','Server Validation'],
  ['MySQL','Tables & SQL'],
  ['API Response','200 / 201 / 400 JSON'],
  ['Browser','Feedback & UI Update']
 ]
 return <div className="fs-arch" role="region" aria-label="Full-stack architecture diagram">
  <strong>Full-Stack Data Flow</strong>
  <div className="fs-hops">{hops.map(([title,sub],i)=><div key={i} className="fs-hop-wrap">
   <div className="fs-hop"><b>{title}</b><small>{sub}</small></div>
   {i<hops.length-1&&<span className="fs-arrow" aria-hidden="true">→</span>}
  </div>)}</div>
  {text&&<details><summary>What each part does (plain English)</summary><p>{text}</p></details>}
 </div>
}

export function DesignReference({preview}:{preview?:string}){
 if(preview==='edutrack')return <EduTrack/>
 if(preview==='portfolio'){
  return <div className="fs-mock">
   <div className="fs-mock-nav"><b>Aarav Sharma</b><span>Home · About · Contact</span></div>
   <h3>Hi, I am Aarav Sharma</h3>
   <p>Full-stack learner building accessible websites with HTML, CSS, JavaScript, Node.js & MySQL.</p>
   <div className="fs-pills">{['HTML5','CSS Grid','JavaScript','Node.js','Express','MySQL'].map(s=><span key={s}>{s}</span>)}</div>
   <div className="fs-mock-box"><strong>Contact Form → POST /api/contact → portfolio_db.contact_messages</strong>
    <small>Name · Email · Message · Client + Server Validation · 201 Confirmation</small></div>
  </div>
 }
 if(preview==='library-mgmt'){
  return <div className="fs-mock">
   <div className="fs-mock-nav"><b>City Central Library</b><span>Home · Membership</span></div>
   <h3>Book Catalogue · 4 of 6 available</h3>
   <div className="fs-mock-cards">
    <div><b>Clean Code Basics</b><small>A. Mehta</small><em className="ok">Available</em></div>
    <div><b>Stories of the River</b><small>R. Sen</small><em className="bad">Checked Out</em></div>
   </div>
   <div className="fs-mock-box"><strong>Membership Form → POST /api/members → library_management_db.members</strong>
    <small>Name · Email · 10-Digit Phone (VARCHAR) · Address</small></div>
  </div>
 }
 if(preview==='local-library'){
  return <div className="fs-mock">
   <div className="fs-mock-nav"><b>Neighborhood Local Library</b><span>Home · Sign Up</span></div>
   <h3>Available Books & Secure Reader Accounts</h3>
   <div className="fs-mock-cards">
    <div><b>The Secret Garden</b><small>F. H. Burnett · Classic</small></div>
    <div><b>Malgudi Days</b><small>R. K. Narayan · Fiction</small></div>
   </div>
   <div className="fs-mock-box"><strong>Sign-Up → POST /api/register → bcrypt hash → local_library_db.users</strong>
    <small>Name · Unique Email (409 on duplicate) · Hashed Password (never plaintext)</small></div>
  </div>
 }
 if(preview==='school'){
  return <div className="fs-mock">
   <div className="fs-mock-nav"><b>Sunrise Public School</b><span>Home · Admissions</span></div>
   <h3>Admissions Open · Class 1 to Class 10</h3>
   <div className="fs-pills">{['Primary (1–5)','Middle (6–8)','Secondary (9–10)','Science Lab','Library'].map(s=><span key={s}>{s}</span>)}</div>
   <div className="fs-mock-box"><strong>Private Enquiry → POST /api/admissions → school_db.admission_enquiries</strong>
    <small>Student Name · Parent Email · Class Dropdown · Message (never exposed publicly)</small></div>
  </div>
 }
 if(preview==='inventory'){
  return <div className="fs-mock">
   <div className="fs-mock-nav"><b>Metro Supply Store</b><span>Inventory · Add Item</span></div>
   <div className="stats">{['Products|3','Total Units|40','Value|$252.88','Low Stock|1'].map(x=><span key={x}>{x.split('|')[0]}<b>{x.split('|')[1]}</b></span>)}</div>
   <div className="fs-mock-cards">
    <div><b>Notebook A4 Pack</b><small>Qty 24 · $4.50</small><em className="ok">In Stock</em></div>
    <div><b>Whiteboard Markers</b><small>Qty 4 · $6.25</small><em className="warn">Low Stock</em></div>
   </div>
   <div className="fs-mock-box"><strong>Two-Way Sync · GET & POST /api/items → inventory_db.items (DECIMAL 10,2)</strong></div>
  </div>
 }
 return null
}

type QuizData={prompt:string,options:string[],answer:number,explanation:string}

export function PhaseCheck({raw,stepId}:{raw?:string,stepId:string}){
 const [choice,setChoice]=useState<number|null>(null)
 const [checked,setChecked]=useState(false)
 if(!raw)return null
 let quiz:QuizData|null=null
 try{
  const parsed=JSON.parse(raw)
  if(parsed&&typeof parsed.prompt==='string'&&Array.isArray(parsed.options)&&typeof parsed.answer==='number')quiz=parsed
 }catch{return null}
 if(!quiz)return null
 const right=choice===quiz.answer
 return <div className="fs-quiz">
  <fieldset>
   <legend>Optional knowledge check (ungraded)</legend>
   <p>{quiz.prompt}</p>
   {quiz.options.map((opt,i)=><label className="aw-check" key={i}>
    <input type="radio" name={'quiz-'+stepId} checked={choice===i} onChange={()=>{setChoice(i);setChecked(false)}}/>
    <span>{opt}</span>
   </label>)}
   <div className="aw-row">
    <button type="button" className="button secondary" disabled={choice===null} onClick={()=>setChecked(true)}>Check understanding</button>
   </div>
   {checked&&<p role="status" className={right?'fs-quiz-ok':'fs-quiz-try'}>
    {right?'✓ Spot on! ':'Not quite — try reviewing the explanation: '}{quiz.explanation}
   </p>}
  </fieldset>
 </div>
}
