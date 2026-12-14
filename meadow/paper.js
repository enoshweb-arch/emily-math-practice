import {createSet,materialize,fingerprint} from './drills.js?v=6'
import {math,esc} from './maths.js?v=4'

export const stages=['Warm Up','Core Skills','Challenge']
export const part=n=>'abcd'[(n-1)%4]+')'
export const stageIndex=n=>Math.floor((n-1)/4)
export const total=stages.length*4
export const percentage=n=>Math.round(1000*n/total)/10
// Code format 1 reserves 1,000,000 to 8,999,999 for 16 topics × 500,000 seeds.
// The Damm check digit catches single-digit errors and adjacent swaps in the sheet number.
const rows=['0317598642','7092154863','4206871359','1750983426','6123045978',
 '3674209581','5869720134','8945362017','9438617205','2581436790']
function checkDigit(digits){
 let digit=0
 for(const c of digits)digit=Number(rows[digit][Number(c)])
 return digit
}
const seedsPerTopic=500000,base=1000000
function codeV1(s){
 const digits=String(base+16*(s.seed-1)+s.topic-1)
 return digits.slice(0,4)+' '+digits.slice(4)+checkDigit(digits)
}
export const pageCode=(s,page)=>paperID(s)+(page?'-'+page:'')
export function paperID(s){
 if(s.codeVersion===1)return codeV1(s)

 // Use the original byte order so old results keep the same paper number.
 const draws=s.draws[s.topic-1]
 const bytes=new Uint8Array(1+4*draws.length),view=new DataView(bytes.buffer)
 bytes[0]=s.topic
 draws.forEach((n,i)=>view.setUint32(1+4*i,n))
 const serial=btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_')
 let h=2166136261
 for(const c of serial)h=Math.imul(h^c.charCodeAt(0),16777619)
 return (h>>>0).toString(16).toUpperCase().padStart(8,'0').slice(0,6)
}
const randomSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0]||1
// Do not use the student's history during decoding. If an exercise has appeared
// recently, pick a different whole set at creation time, never change an individual draw.
function buildV1(topic,seed){
 return {mode:'practice',worksheet:true,topic,seed,codeVersion:1,draws:createSet(seed,topic,[],total),keys:null,
  started:Date.now(),deadline:0,at:0,checked:false,answers:{},work:{},
  selfMark:{correct:null,wrong:[],hard:[]}}
}
export function newSheet(topic,recent=[]){
 const last=recent.filter(s=>s&&s.topic===topic&&!s.keys).slice(0,3)
 const seen=last.map(s=>new Set(materialize(s)[topic-1].items.map(fingerprint)))
 let best,lowest=Infinity
 for(let i=0;i<80;i++){
  const seed=1+randomSeed()%seedsPerTopic
  if(last.some(s=>s.codeVersion===1&&s.seed===seed))continue
  const candidate=buildV1(topic,seed)
  if(!last.length)return candidate
  const keys=materialize(candidate)[topic-1].items.map(fingerprint)
  const overlap=seen.reduce((sum,set,j)=>sum+(j?1:32)*keys.filter(k=>set.has(k)).length,0)
  if(!overlap||i>=10&&overlap<32)return candidate
  if(overlap<lowest){lowest=overlap;best=candidate}
 }
 return best||buildV1(topic,1+last.length)
}
export function lookupCode(value,legacy=[]){
 const input=String(value).trim().toUpperCase().replace(/[\s\u200e\u200f]/g,'').replace(/[‐‑–−]/g,'-')
 const old=/^([A-F0-9]{6})(?:-?([1-3]))?$/.exec(input)
 if(old){
  const sheet=legacy.find(s=>s?.selfMark&&!s.codeVersion&&paperID(s)===old[1])
  if(sheet)return {sheet,page:Number(old[2]||0)}
  if(input.length===6||/[A-F]/.test(input))return {error:'Older sheet numbers only work in a browser that still has the original worksheet or its saved score.'}
 }
 const parts=/^(\d{4})-?(\d{4})(?:-?([1-3]))?$/.exec(input)
 if(!parts)return {error:'Enter the 8 digits on the sheet. Add 1, 2 or 3 for a single page.'}
 const id=parts[1]+parts[2],number=Number(id.slice(0,7))-base
 if(number<0||number>=16*seedsPerTopic||checkDigit(id)!==0)return {error:'That code doesn’t match. Check the digits at the bottom of the printed page.'}
 const topic=number%16+1,seed=Math.floor(number/16)+1
 return {sheet:buildV1(topic,seed),page:Number(parts[3]||0)}
}
export function similar(s,recent){
 const seed=randomSeed(), ranks=s.draws[s.topic-1].map(draw=>draw%10)
 return {seed,worksheet:true,draws:createSet(seed,s.topic,[s,...recent],total,ranks)}
}
export function setFlag(m,kind,n,on){
 m[kind]=m[kind].filter(v=>v!==n)
 if(on)m[kind].push(n)
 m[kind].sort((a,b)=>a-b)
 if(kind==='wrong'&&!m.manual)m.correct=total-m.wrong.length
}
export function markError(m){
 if(!Number.isInteger(m.correct)||m.correct<0||m.correct>total)return 'Enter a whole number from 0 to 12 in either box.'
 if(m.wrong.length>total-m.correct)return 'You marked '+m.wrong.length+' incorrect. Check the totals or remove an incorrect mark.'
 return ''
}

const instruction=[
 '',
 'Simplify the following expressions.',
 'Write an algebraic expression for each of the following.',
 'Use the formulae to answer the questions below.',
 'Substitute the given values and work out each expression.',
 'Write a simplified formula for each situation.',
 'Expand and simplify the following expressions.',
 'The diagrams show rectangles. All lengths are in centimetres.',
 'Work out the following.',
 'Convert between fractions, decimals and percentages.',
 'Work out the following percentages.',
 'Work out the following.',
 'Work out the following.',
 'Answer the following questions about distances.',
 'Answer the following questions about quantities.',
 'Read each problem carefully and show your working.',
 'The diagrams show triangles. All lengths are in centimetres.'
]
const simplest='Give your answer in simplest form. Use a mixed number if needed.'
function diagram(q){
 const [type,a,b,c]=q.diagram
 const label=(x,y,v)=>{
  let t=String(v).replaceAll('-','−')
  if(t.includes(' '))t='('+t+')'
  return `<text x="${x}" y="${y}">${esc(t)} cm</text>`
 }
 const shape=type==='box'
  ?'<rect x="101" y="6" width="140" height="79"/>'+label(171,106,a)+label(302,50,b)
  :'<path d="M182 4L116 91H248Z"/>'+label(83,47,a)+label(281,47,b)+label(182,111,c)
 return `<svg viewBox="0 0 364 116" class="examShape" text-anchor="middle">${shape}</svg>`
}
function conversion(qs){
 return `<table class="examTable"><thead><tr><th></th>${qs[0].cells.map(c=>'<th>'+c.name+'</th>').join('')}<th></th></tr></thead><tbody>${qs.map(q=>
  `<tr class="printRow"><td>${part(q.number)}</td>${q.cells.map((c,i)=>'<td>'+(i===q.given?math(c.answer)+(c.unit||''):'')+'</td>').join('')}<td>(1)</td></tr>`
 ).join('')}</tbody></table>`
}
function printRow(q){
 let text=q.p
 if([8,11,13,14].includes(q.id)||q.id===12&&q.rank>3)text=text.replace(simplest,'').trim()
 if(['Simplify the expression.','Expand and simplify.','Find the value.'].includes(text))text=''
 const expr=q.expr?math(q.expr)+([1,4,6,8,11,12].includes(q.id)&&!q.expr.includes('=')?' =':''):''
 const drawing=[7,16].includes(q.id)?diagram(q):''
 return `<div class="printRow"><span>${part(q.number)}</span><div class="printTask">${math(text)}${expr?(text?'<br>':'')+expr:''}${drawing}</div><span>(1)</span></div>`
}
// A separate questions-only version is used even while the key is open.
export function printPages(s,items){
 const topic=s.topic
 return '<div class="paperPrint" aria-hidden="true">'+stages.map((name,i)=>{
  const qs=items.slice(i*4,i*4+4), grid=qs.every(q=>q.cells)
  const italic=[8,11,13,14].includes(topic)||topic===12&&i>0
  return `<section class="paperPage">
    <div class="printHead"><b>Question ${topic}:</b><span>${name}</span></div>
    <div class="examInstruction">${grid?'Complete the table below. Give fractions in their simplest form.':instruction[topic]}${italic?'<br><i>Give your answers in the simplest form and as mixed numbers where necessary.</i>':''}</div>
    <div class="printBody">${grid?conversion(qs):qs.map(printRow).join('')}</div>
    <b class="examTotal">(Total: 4 marks)</b>
    <div class="examFoot"><span>Page code <b>${pageCode(s,i+1)}</b></span>- ${i+1} -<small>Maths Meadow · Answers</small></div>
  </section>`
 }).join('')+'</div>'
}
