import {useState} from 'react'
import {unzipSync} from 'fflate'
import {bundle,pack,setupFor,html,css} from './starter.mjs'
import {isFullstackPreview} from './fullstackStarters.mjs'

function inspect(bytes:Uint8Array){
 const names:string[]=[]
 unzipSync(bytes,{filter:f=>{names.push(f.name+' · '+f.originalSize+' bytes');return false}})
 if(!names.length)throw Error('Empty ZIP')
 return names
}
function download(file:File){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(file)
 link.download=file.name
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
export function KitEditor({save}:{save:(file:File)=>void}){
 const [pending,set]=useState<File>(),[message,show]=useState('')
 async function prepare(files:File[],generate:boolean){
  set(undefined)
  try{
   if(!files.length||files.reduce((n,f)=>n+f.size,0)>8388608)throw Error()
   let file=files[0]
   if(generate){
    const entries:Record<string,Uint8Array>=Object.create(null)
    for(const f of files){
     if(!/\.(html|css|js|txt|md|json|png|jpe?g|webp)$/i.test(f.name)||entries[f.name])throw Error()
     entries[f.name]=new Uint8Array(await f.arrayBuffer())
    }
    file=new File([new Uint8Array(pack('Project-Starter',entries))],'Project-Starter.zip')
   }
   show(inspect(new Uint8Array(await file.arrayBuffer())).join('\n'))
   set(file)
  }catch{show('Choose a valid ZIP or unique web source files up to 8 MB total.')}
 }
 return <details><summary>Upload or replace starter kit</summary>
 <p>Only include files students may see. Saving replaces the student download immediately on a published project. Add preview images and setup notes in Edit project → Resources.</p>
 <label>Custom ZIP<input type="file" accept=".zip" onChange={e=>prepare(Array.from(e.target.files||[]),false)}/></label>
 <label>Generate ZIP from files in one folder · HTML, CSS, JS, JSON, MD, TXT, PNG, JPG or WebP<input type="file" multiple onChange={e=>prepare(Array.from(e.target.files||[]),true)}/></label>
 {message&&<pre>{message}</pre>}
 {pending&&<div className="aw-row"><button onClick={()=>download(pending)}>Verify download</button><button className="button primary" onClick={()=>save(pending)}>Save starter ZIP</button></div>}</details>
}
export function Kit({b,url}:{b:Record<string,any>,url?:string}){
 const [listing,list]=useState(''),[error,fail]=useState('')
 async function read(preview:boolean){
  fail('')
  try{
   const {root,files}=bundle(b)
   let bytes
   if(url){
    const r=await fetch(url,{redirect:'error',cache:'no-store'})
    if(!r.ok)throw Error()
    bytes=new Uint8Array(await r.arrayBuffer())
   }else bytes=pack(root,files)
   const names=inspect(bytes)
   if(preview)list(names.join('\n'))
   else download(new File([new Uint8Array(bytes)],root+'.zip',{type:'application/zip'}))
  }catch{fail('Could not open the starter ZIP. Refresh and check your access or contact your teacher.')}
 }
 const edu=b.preview==='edutrack'
 const fullstack=isFullstackPreview(b.preview)
 const generated=bundle(b).files
 const previewHtml=edu
  ? html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>').replace('<script src="script.js"></script>','')
  : (generated['index.html']||generated['frontend/index.html']||'<p>Open starter files locally.</p>')
      .replace(/<script[\s\S]*?<\/script>/gi,'')
      .replace(/<link[^>]*rel=["']stylesheet["'][^>]*>/gi,generated['frontend/style.css']?'<style>'+generated['frontend/style.css']+'</style>':'')
 return <article><h2>Get started{fullstack?' · Optional Starter Kit':''}</h2>
 <p>{fullstack?'This starter ZIP contains only the folder skeleton, HTML stubs, TODO markers, and .env.example template (no solutions or passwords). You may also create these files manually from Phase 2 onward.':'Download the starter skeleton with commented TODO markers and follow one step at a time.'}</p>
 <div className="aw-row"><button type="button" className="button primary" onClick={()=>read(false)}>Download Starter Kit</button>
 <button type="button" onClick={()=>listing?list(''):read(true)}>{listing?'Hide contents':'Preview ZIP contents'}</button></div>
 {error&&<p role="alert">{error}</p>}{listing&&<pre>{listing}</pre>}
 <details><summary>{fullstack?'Quick setup · VS Code + Node.js + MySQL':'Quick setup · VS Code + browser'}</summary><p>{b.setup}</p><ol>{setupFor(b).map(x=><li key={x}>{x}</li>)}</ol></details>
 <details><summary>Preview starter interface</summary>
 {/^https:\/\//i.test(b.startImage)?<img loading="lazy" referrerPolicy="no-referrer" alt="Starter interface" src={b.startImage}/>:url?<p>{b.startPreview||'Download and extract the ZIP to inspect this custom interface locally.'}</p>:<iframe sandbox="" title="Starter interface" srcDoc={previewHtml}/>}</details>
 <details><summary>View project requirements</summary><p>{b.objectives}</p><ol start={fullstack?1:0}>{b.steps.filter((s:any)=>!s.extension).map((s:any)=><li key={s.id}>{s.build||s.title} · {s.expected}</li>)}</ol></details>
 <details><summary>Test cases</summary><p>{b.tests||generated['TEST_CASES.md']}</p></details>
 </article>
}
