import {test} from 'node:test'
import assert from 'node:assert/strict'
import {zipSync,strToU8} from 'fflate'
import {assignments,visible,studentView,validateUpload,link} from '../server/assignments.mjs'
const a={id:'a',brief:{title:'Task'},state:'published',audience:['s'],solution:'hidden',files:[],revision:1}
const m={role:'student',id:'s'}
test('assignment distribution and solution release',()=>{
 assert.equal(visible(a,m),true)
 assert.equal(visible(a,{...m,id:'other'}),false)
 for(const state of ['archived','draft'])assert.equal(visible({...a,state},m),false)
 assert.equal(visible({...a,audience:null},m),true)
 assert.ok(!('solution' in studentView(a))&&!('audience' in studentView(a)))
 assert.equal(studentView({...a,released:true}).solution,undefined)
 assert.equal(studentView({...a,released:true},true).solution,'hidden')
 const gated=studentView({...a,brief:{steps:[{id:'locked',extension:true}]},files:[{step:'locked'}]})
 assert.deepEqual(gated.files,[])
 assert.deepEqual(gated.brief.steps,[])
})
test('student list and file retrieval isolate attempts',async()=>{
 const db={storage:{from:()=>({download:key=>({data:key})})},from(table){
 let data=table==='assignments'?[a]:['other','s'].map(student=>({assignment:'a',student,done:[],attempts:[{file:{name:'x.zip',key:student}}]}))
 return {select(){return this},order(){return this},eq(k,v){data=data.filter(x=>x[k]===v);return this},in(){return this},maybeSingle(){return {data:data[0]}},then(resolve){resolve({data})}}
 }}
 const req=(cmd)=>new Request('https://example.org/api/assignments',{method:'POST',body:JSON.stringify({cmd,id:'a'})})
 const list=await (await assignments(req('list'),db,m)).json()
 assert.deepEqual(list.work.map(w=>w.student),['s'])
 assert.ok(!JSON.stringify(list).includes('hidden'))
 for(const cmd of ['review','save','create'])await assert.rejects(assignments(req(cmd),db,m))
 const get=key=>assignments(new Request('https://example.org/api/assignments?id=a&file='+key),db,m)
 await assert.rejects(get('other'))
 assert.match((await get('s')).headers.get('content-disposition'),/^attachment/)
})
test('file and link safety',()=>{
 assert.equal(validateUpload('code.zip',zipSync({'src/main.js':strToU8('alert(1)')}),false),'zip')
 for(const path of ['../bad.js','evil.exe'])assert.throws(()=>validateUpload('test.zip',zipSync({[path]:strToU8('x')}),false))
 assert.throws(()=>validateUpload('x.zip',strToU8('PK fake'),false))
 assert.throws(()=>validateUpload('x.pdf',strToU8('%PDF-1.7\n%%EOF'),false))
 assert.equal(validateUpload('x.pdf',strToU8('%PDF-1.7\n%%EOF'),true),'pdf')
 for(const value of ['javascript:alert(1)','https://github.com.evil.org/a/b','http://github.com/a/b'])assert.throws(()=>link(value,true))
})
