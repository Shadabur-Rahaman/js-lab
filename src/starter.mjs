import {zipSync,strToU8} from 'fflate'
import {isFullstackPreview,buildFullstackBundle} from './fullstackStarters.mjs'

export const setup=[
 'Download the Starter Kit ZIP.', 'Extract the ZIP before editing.',
 'Open the extracted folder in VS Code.', 'Open index.html in a browser or use Live Server.',
 'Open script.js.', 'Find TODO 1 after the project walkthrough (Step 0).',
 'Work through one step at a time.', 'Save, refresh and check the browser console.',
 'Mark the matching step complete in JS LAB.', 'ZIP your finished folder and submit it below.'
]
export const fullstackSetup=[
 'Download and extract the optional Starter Kit ZIP (or create the folders yourself as taught in Phase 2).',
 'Open the extracted project folder in VS Code and read README.md to see what each file does.',
 'Complete Phase 2 (HTML), Phase 3 (CSS), and Phase 4 (JavaScript & DOM) inside frontend/ using Live Server.',
 'Install Node.js LTS and local MySQL Community Server 8.x (follow Phase 5 step-by-step instructions).',
 'Run database/schema.sql in MySQL Workbench or the MySQL CLI to create this project\'s own local database.',
 'Copy backend/.env.example to backend/.env, enter your local MySQL password, then run npm install and npm start inside backend/.',
 'Connect frontend/script.js to your local Express API with fetch() and run every test case in TEST_CASES.md.',
 'Remove backend/node_modules/ and exclude backend/.env before zipping your finished project for teacher review.'
]
export function setupFor(b){
 if(isFullstackPreview(b.preview))return fullstackSetup
 return setup.map((x,i)=>i===5&&b.preview!=='edutrack'?'Find the first numbered TODO in the starter.':x)
}
const checks=[
 ['index.html · #result and #lowest','Report outline','Point out where a family will find the result and weakest subject.'],
 ['index.html, style.css and script.js','Extracted folder','Change the heading color, refresh and check the console for errors.'],
 ['index.html · #studentName, #roll, #className and #subjects','Static report','Count four cards and five rows. Check that each ID occurs once.'],
 ['style.css · .cards','Browser width','Resize from desktop to 360px. Check the table and cards fit.'],
 ['student object','Asha, 12, 10B','Log the object and read each property separately.'],
 ['#studentName, #roll, #className','student object','Change Asha to Mina in the object and reload. Restore Asha.'],
 ['subjects array','Five sample subjects','Log the first name and last mark and check their types.'],
 ['subjects loop','Five records','Count five console lines. Check their order.'],
 ['#total','Five marks','Change 70 to 71. Expect 426 instead of 425.'],
 ['#average and #percentage','425 of 500','Try five 50s. Expect 50 and 50%.'],
 ['#grade','Percentage','Compare 89 with 90. Expect A then A+.'],
 ['#result and #grade','Individual marks','Try four 100s and a 34. Expect Fail and F even at 86.8%.'],
 ['calculateTotal, calculateAverage, calculatePercentage, calculateGrade, checkResult','Five subject objects','Call each function and compare its return value with the original report.'],
 ['#subjects · .subject, .marks, .grade, .status, .bar','subjects array','Check each row against the sample. Set each progress bar value to its mark.'],
 ['.status, .grade and #result','35 then 34','Check both the text and the color change.'],
 ['#highest and #lowest','Five records','Swap the first and last marks. Verify the subject names swap too.'],
 ['#remarks','Overall result and percentage','Compare the sample with one failing mark. Look for specific advice.'],
 ['TEST_CASES.md','Each test row','Reload after every change. Compare all cards and restore the sample.'],
 ['README.md','Finished project','Extract a clean copy and explain how changing one mark affects the report.']
]
const tests=`Use five numeric marks out of 100 in script.js. Refresh after each edit.
Marks | Total | Average | Percentage | Grade | Result
95 88 82 90 70 | 425 | 85 | 85% | A | Pass
100 100 100 100 34 | 434 | 86.8 | 86.8% | F | Fail
20 20 20 20 20 | 100 | 20 | 20% | F | Fail
35 35 35 35 35 | 175 | 35 | 35% | E | Pass
100 100 100 100 100 | 500 | 100 | 100% | A+ | Pass
0 0 0 0 0 | 0 | 0 | 0% | F | Fail
Sample extremes: Mathematics 95 and Social Science 70. Remark: Excellent work!
Optional validation for the forms phase: empty list, missing mark, blank, "abc", -1 or 101 → show a correction message and no report. Never treat blank as zero.`

export function guide(b){
 if(b.preview!=='edutrack')return b
 const changes=[
 null,['Check the project files','Extract EduTrack-Starter and inspect the linked files. Open index.html and try a different heading color.'],
 ['Explore the HTML structure','Trace the supplied profile, cards, rows and summary. Match the dashes to the JavaScript targets. Leave the future form disabled.'],
 ['Inspect the responsive layout','Find the card grid and media query. Try adjusting the spacing and compare narrow and wide layouts.']
 ]
 return {...b,tests:b.tests??tests,folder:b.folder?.startsWith("EduTrack/")?'EduTrack-Starter/\n  index.html · style.css · script.js\n  README.md · INSTRUCTIONS.md · TEST_CASES.md · PROGRESS_CHECKLIST.md':b.folder,
 steps:b.steps.map(s=>{
 const n=Number(s.id.replace(/^edu-/,'')), c=checks[n]
 if(!c||!s.id.startsWith('edu-'))return s
 const change=changes[n]
 return {target:c[0],input:c[1],test:c[2],...s,...(change&&!s.target?{build:change[0],instructions:change[1],check:change[0]+'\n'+c[2]}:{})}
 })}
}

const cells=['subject','marks','grade','status']
const fields=['Name','Roll','Class','Mathematics','Science','English','Computer Science','Social Science']
export const html=`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>EduTrack | Performance report</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
<header><small>STUDENT PERFORMANCE / 01</small><h1>EduTrack</h1></header>
<main>
  <section>
    <h2 id="studentName">—</h2>
    Roll <span id="roll">—</span> · Class <span id="className">—</span>
  </section>
  <div class="cards">
${['Total','Average','Percentage','Grade'].map(x=>'    <section>'+x+'<strong id="'+x.toLowerCase()+'">—</strong></section>').join('\n')}
  </div>
  <section>
    <table id="subjects">
      <caption>Subject breakdown</caption>
      <thead><tr><th>Subject</th><th>Marks</th><th>Grade</th><th>Status</th><th>Bar</th></tr></thead>
      <tbody>
${Array(5).fill('        <tr>'+cells.map(x=>'<td class="'+x+'">—</td>').join('')+'<td><progress class="bar" max="100" value="0" aria-label="Marks"></progress></td></tr>').join('\n')}
      </tbody>
    </table>
    <p>Highest · <span id="highest">—</span></p>
    <p>Lowest · <span id="lowest">—</span></p>
  </section>
  <section><h2>Overall · <span id="result">—</span></h2>Remarks · <span id="remarks">—</span></section>
  <details>
    <summary>Future phase · Edit report</summary>
    <form><fieldset disabled>
      <legend>Unlock when learning forms</legend>
${fields.map((x,i)=>'      <label for="field'+i+'">'+x+'</label><input id="field'+i+'" '+(i<3?'type="text"':'type="number" min="0" max="100"')+'>').join('\n')}
      <button type="button" id="generate">Generate result</button>
      <button type="reset" id="reset">Reset</button>
    </fieldset></form>
  </details>
</main>
<footer>EduTrack · Five subjects / 500 marks</footer>
<script src="script.js"></script>
</body>
</html>`
export const css=`/* Page and type */
* { box-sizing: border-box; }
body {
  max-width: 960px;
  margin: auto;
  padding: clamp(12px, 4vw, 40px);
  background: #0c1221;
  color: #edf4ff;
  font: 16px/1.5 system-ui, sans-serif;
  overflow-wrap: anywhere;
}
h1, h2, p { margin: 4px 0; }
h1 { font-size: clamp(36px, 6vw, 56px); }
small, strong, summary { color: #77efd3; }
small { letter-spacing: .14em; }
footer, th { color: #b4c7db; }
header, footer, details { padding: 16px 0; }
/* Report panels */
section {
  background: linear-gradient(125deg, #192d43, #131e33);
  border: 1px solid #30455f;
  padding: clamp(10px, 2vw, 20px);
  border-radius: 16px;
  margin-bottom: 12px;
}
.cards { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
strong { display: block; font-size: 26px; }
/* Marks and optional forms */
table { width: 100%; border-collapse: collapse; table-layout: fixed; }
caption { text-align: left; font-size: 20px; font-weight: bold; }
td, th { text-align: right; padding: 12px 1px; border-bottom: 1px solid #30455f; }
td:first-child, th:first-child { width: 32%; text-align: left; }
progress { width: 90%; accent-color: #77efd3; }
fieldset { min-width: 0; }
input { display: block; width: 100%; margin-bottom: 12px; }
button, input { padding: 8px; border-radius: 6px; }
@media (max-width: 600px) {
  .cards { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px; }
  table { font-size: 12px; }
}`
export function bundle(b){
 if(isFullstackPreview(b.preview))return buildFullstackBundle(b)
 const edu=b.preview==='edutrack', root=edu?'EduTrack-Starter':'Project-Starter'
 const steps=b.steps.filter(s=>!s.extension||s.unlocked)
 const title=(s,i)=>'TODO '+i+' · '+s.title
 const notes=steps.map((s,i)=>[title(s,i),s.target,s.instructions||s.build,'Input: '+(s.input||b.sample||'See requirements'),'Expected: '+(s.expected||b.expected||'See requirements'),s.test||s.check].filter(Boolean).join('\n'))
 const script=notes.map((note,i)=>note.split(/\r\n?|\n|\u2028|\u2029/).map(line=>'// '+line).join('\n')+
 (edu&&steps[i].id==='edu-12'?'\nfunction calculateTotal(records) {\n  // Return a number here.\n}\n':'')).join('\n\n')
 const files={
 'index.html':edu?html:'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Project</title><link rel="stylesheet" href="style.css"><main id="app">Your project starts here</main><script src="script.js"></script></html>',
 'style.css':edu?css:'body { font: 18px system-ui; margin: 5%; }',
 'script.js':script,
 'README.md':['# '+b.title,b.description,'## Tools','VS Code and a browser. No installation of packages required.', '## Files',root+'/ contains index.html (structure), style.css (appearance), script.js (your work), README.md, INSTRUCTIONS.md, TEST_CASES.md and PROGRESS_CHECKLIST.md.', '## Run',...setupFor(b),b.setup,'## Troubleshooting','If nothing changes, check that you extracted the folder, saved script.js and opened the matching index.html. Read the first console error. Dashes are normal before you write code.', '## Submit','Restore sample data, compress the folder and attach it under Submit completed project in JS LAB.'].filter(Boolean).join('\n\n'),
 'INSTRUCTIONS.md':[b.objectives,b.sample,...notes].join('\n\n'),
 'TEST_CASES.md':b.tests||notes.join('\n\n'),
 'PROGRESS_CHECKLIST.md':steps.map((s,i)=>'- [ ] '+title(s,i)).join('\n')
 }
 return {root,files}
}
export function pack(root,files){
 return zipSync(Object.fromEntries(Object.entries(files).map(([n,v])=>[root+'/'+n,typeof v==='string'?strToU8(v):v])))
}


