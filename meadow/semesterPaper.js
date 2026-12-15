import {createSet,materialize,topics,groups,pagesFor,fingerprint} from './semester.js?v=9'
import {questionArt} from './semesterArt.js?v=9'
import {math,esc} from './maths.js?v=4'
import {stages,part} from './paper.js?v=8'

// A leading zero separates Semester A codes from every existing Exam 1 code.
// 32 topic slots leave space for additional exercises without renumbering.
const rows=['0317598642','7092154863','4206871359','1750983426','6123045978','3674209581','5869720134','8945362017','9438617205','2581436790']
function check(digits){
 let x=0
 for(const d of digits)x=+rows[x][+d]
 return x
}
const randomSeed=n=>1+crypto.getRandomValues(new Uint32Array(1))[0]%n
export function paperID(s){
 const value=s.topic?32*(s.seed-1)+s.topic-1:800000+s.seed-1
 const digits=String(value).padStart(7,'0')
 return digits.slice(0,4)+' '+digits.slice(4)+check(digits)
}
export const pageCode=(s,p)=>paperID(s)+(p?'-'+String(p).padStart(s.topic?1:2,'0'):'')
function build(topic,seed){
 const draws=createSet(seed,topic,[],12)
 if(!topic&&seed<=100000)draws.length=25
 return {mode:topic?'practice':'test',topic,seed,codeVersion:1,draws,keys:null,answers:{},work:{},deadline:0,
  ...(topic?{worksheet:true,started:Date.now(),checked:false,at:0,selfMark:{correct:null,wrong:[],hard:[]}}:{paperMock:1})}
}
function fresh(topic,recent){
 const previous=recent.filter(s=>s&&s.topic===topic&&!s.keys)
 const prior=previous.slice(0,2).map(s=>new Set(materialize(s).flatMap(t=>t.items.map(fingerprint))))
 let best,low=Infinity
 for(let i=0;i<36;i++){
  const seed=topic?randomSeed(25000):100000+randomSeed(100000)
  if(previous.some(s=>s.seed===seed))continue
  const p=build(topic,seed)
  if(!prior.length)return p
  const qs=materialize(p).flatMap(t=>t.items.map(fingerprint))
  const overlap=prior.reduce((a,keys,j)=>a+(j?1:100)*qs.filter(k=>keys.has(k)).length,0)
  if(!overlap||i>6&&overlap<100)return p
  if(overlap<low){best=p;low=overlap}
 }
 if(best)return best
 let seed=topic?1:100001
 while(previous.some(s=>s.seed===seed))seed++
 return build(topic,seed)
}
export const newSheet=(id,recent=[])=>fresh(id,recent)
export const newMock=(recent=[])=>fresh(null,recent)
export function similar(s,recent){
 const seed=randomSeed(4000000000)
 return {seed,worksheet:true,draws:createSet(seed,s.topic,[s,...recent],12,s.draws[s.topic-1].map(n=>n%10))}
}
export function lookupCode(value){
 const str=String(value).trim().replace(/[\s\u200e\u200f]/g,'').replace(/[‐‑–−]/g,'-')
 const m=/^(0\d{3})-?(\d{4})(?:-?(\d{1,2}))?$/.exec(str)
 if(!m||check(m[1]+m[2]))return {error:'Check the 8 digits on your paper, including the first zero.'}
 const n=Number((m[1]+m[2]).slice(0,7)),topic=n<800000?n%32+1:null,page=+(m[3]||0)
 if(topic>topics.length)return {error:'This topic code is not available. Check the printed digits.'}
 const limit=topic?3:n<900000?14:groups.length
 if(m[3]&&(!page||page>limit||m[3].length!==(topic?1:2)))return {error:topic?'Use page 1, 2 or 3.':'Use the two digits after the dash, from 01 to '+limit+'.'}
 return {sheet:build(topic,topic?1+Math.floor(n/32):n-800000+1),page}
}
const pageFoot=(s,p)=>`<div class="examFoot"><span>Page code <b>${pageCode(s,p)}</b></span>· ${p} ·<small>Exam 2 · Semester A</small></div>`
const prompts={3:'Find the highest common factor of each pair.',4:'Find the lowest common multiple of each pair.',11:'Estimate each square root to one decimal place.',12:'Simplify the expressions.',15:'Simplify the fractions.',16:'Add or subtract. Simplify and use mixed numbers where necessary.',17:'Change the improper fractions into mixed numbers.',18:'Change the mixed numbers into improper fractions.',19:'Multiply. Simplify and give mixed numbers where necessary.',20:'Fill the two gaps in each row. Write each fraction as a single fraction in simplest form.',22:'Expand and simplify.'}
function row(q,i,worksheet=false){
 const text=prompts[q.id]&&q.expr?'':q.p
 const art=questionArt(q,false,true,!worksheet)
 const label=worksheet?part(q.number):q.id===26?'':q.part+')'
 const eq=q.expr?math(q.expr)+([12,15,16,17,18,19,22].includes(q.id)?' =':''):''
 const cls=q.plot?' withPlot':''
 return `<div class="termRow${cls}"><b>${label}</b><div class="termTask"><div>${math(text)}${eq&&text?' &nbsp; ':''}${eq}</div>${art}</div></div>`
}
function conversions(items,worksheet){
 return `<table class="termTable convertSheet"><thead><tr><th></th><th>Fraction</th><th>Percentage</th><th>Decimal</th></tr></thead><tbody>${items.map(q=>`<tr><td>${worksheet?part(q.number):q.part+')'}</td>${q.cells.map((f,i)=>'<td>'+(i===q.given?math(f.answer)+f.unit:'')+'</td>').join('')}</tr>`).join('')}</tbody></table>`
}
function section(id,items,worksheet=false){
 const name=topics[id-1].title
 const points=items.reduce((sum,q)=>sum+q.points,0)
 return `<section class="termExercise ex${id}">
  <div class="termExHead"><strong>Exercise ${id} &nbsp; · &nbsp; ${esc(name)}</strong><span>(${points} ${points===1?'mark':'marks'})</span></div>
  ${prompts[id]?'<div class="termPrompt">'+prompts[id]+'</div>':''}
  ${id===20?conversions(items,worksheet):'<div class="termRows" style="--rowcount:'+items.length+'">'+items.map((q,i)=>row(q,i,worksheet)).join('')+'</div>'}
 </section>`
}
function page(s,p,header,body,cls){
 return `<section class="paperPage termPage ${cls}"><div class="printHead"><b>${header}</b><span>Show your working</span></div>${body}${pageFoot(s,p)}</section>`
}
export function printPages(s,items){
 return '<div class="paperPrint termPrint" aria-hidden="true">'+stages.map((st,i)=>page(s,i+1,'Worksheet · '+st,section(s.topic,items.slice(i*4,i*4+4),true),'singleTopic')).join('')+'</div>'
}
export function printMock(s,data){
 return '<div class="paperPrint termPrint" aria-hidden="true">'+pagesFor(s).map((ids,i)=>page(s,i+1,'Semester A · Mock test · 70 minutes · 100 marks',ids.map(id=>section(id,data[id-1].items)).join(''),'fullTerm termPage'+(i+1))).join('')+'</div>'
}
