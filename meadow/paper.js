import {qrSVG} from './qr.js'
import {createSet} from './drills.js?v=3'
import {esc} from './maths.js'

// Only the topic and deterministic draws go into the URL fragment.
// The checksum pairs an answer page with its worksheet, without any account ID.
export function serial(s){
 const bytes=new Uint8Array(81),view=new DataView(bytes.buffer)
 bytes[0]=s.topic
 s.draws[s.topic-1].forEach((n,i)=>view.setUint32(1+4*i,n))
 return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_')
}
export function paperID(s){
 let h=2166136261
 for(const c of serial(s))h=Math.imul(h^c.charCodeAt(0),16777619)
 return (h>>>0).toString(16).toUpperCase().padStart(8,'0').slice(0,6)
}
export function paperURL(s){
 return location.origin+location.pathname+'?v=3#scan/'+serial(s)
}
function blank(topic,seed,draws){
 return {mode:'practice',worksheet:true,topic,seed,draws,keys:null,started:Date.now(),deadline:0,at:0,checked:false,answers:{},work:{}}
}
export function newSheet(topic,recent){
 const seed=crypto.getRandomValues(new Uint32Array(1))[0]||1
 return blank(topic,seed,createSet(seed,topic,recent,20))
}
export function readSheet(token){
 if(!/^[a-zA-Z0-9_-]{108}$/.test(token))return null
 const data=Uint8Array.from(atob(token.replaceAll('-','+').replaceAll('_','/')),x=>x.charCodeAt(0))
 const topic=data[0],view=new DataView(data.buffer)
 if(topic<1||topic>16)return null
 const values=Array.from({length:20},(_,i)=>view.getUint32(1+4*i))
 if(new Set(values).size!==20||values.some(n=>n<10||n>4000000009))return null
 if(Array.from({length:10},(_,rank)=>values.filter(v=>v%10===rank).length).some(n=>n!==2))return null
 const draws=Array(16).fill(null);draws[topic-1]=values
 return blank(topic,values[0],draws)
}
export const corners=[[5,5],[175,5],[175,248],[5,248]]
export const bitX=i=>14.4+i*4.2,bitY=39
export const codeBits=id=>'11010110'+parseInt(id,16).toString(2).padStart(24,'0')+'01110'
export const cellX=i=>17+9.5*i,cellY=i=>45+9.75*i
export function answerPage(s,title,items){
 const id=paperID(s)
 const label=(x,y,str,size=3.2,bold=400,colour='#182848')=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${bold}" fill="${colour}">${esc(str)}</text>`
 const rect=(x,y,w,h,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`
 const qr=qrSVG(paperURL(s)).replace('<svg ','<svg x="137" y="1.5" width="35" height="35" ')
 return `<svg class="answerPage" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 253" width="180mm" height="253mm" font-family="DM,Arial,sans-serif">
 ${rect(0,0,180,253,'white')}
 ${corners.map(([x,y])=>rect(x-3.2,y-3.2,6.4,6.4,'black')).join('')}
 ${label(12,6.5,'MATHS MEADOW     /     ANSWER SHEET     /     '+id,3.1,700,'#244cad')}
 ${label(12,14,title,5.1,700)}
 ${label(12,20.3,'Write one character per box in dark ink. Start on the left.',3.35,700)}
 ${label(12,25.7,'Skip units and labels. Use 1/2 for a fraction and x^2 for a square.',3.12)}
 ${label(12,31,s.topic===9?'For two answers, use the left half first and the right half second.':'For mixed numbers leave a box between the parts, like 2 1/3.',3.12)}
 ${qr}
 ${[...codeBits(id)].map((b,i)=>b==='1'?rect(bitX(i)-1.32,bitY-1.32,2.64,2.64,'#000'):'').join('')}
 ${items.map((q,i)=>{
  const y=cellY(i)
  return label(4,y+5.8,String(i+1).padStart(2,'0'),3.8,700)+
   `<rect x="17" y="${y}" width="152" height="8.7" fill="none" stroke="#9baec9" stroke-width=".21"/>`+
   Array.from({length:15},(_,j)=>`<path d="M${cellX(j+1)} ${y}v8.7" stroke="${q.cells&&j===7?'#1a366e':'#b9c8dc'}" stroke-width="${q.cells&&j===7 ? .64 : .19}"/>`).join('')+
   (q.cells?label(170,y+5.7,'A | B',2.85,700):'')
 }).join('')}
 ${label(12,249,'Scan the QR code, then photograph this page with all four black squares in view.',3.35,700)}
 </svg>`
}
function printedStem(q,stem){
 const html=stem(q,true)
 if(!['box','triangle'].includes(q.diagram?.[0]))return html
 const labels=q.diagram.slice(1).map(t=>esc(t)).join(' &nbsp; · &nbsp; ')
 return html.replace('</div>','<div class="measurements">'+(q.id===7?'Length and width':'Side lengths')+' in cm &nbsp; '+labels+'</div></div>')
}
export function printPages(s,title,items,stem,table){
 const id=paperID(s)
 return [0,1].map(n=>`<section class="paperPage">
 <div class="paperName"><b>Maths Meadow &nbsp; / &nbsp; ${id}</b><span>Questions &nbsp; ${n+1} / 2</span></div>
 <h2>${esc(title)}</h2>
 <p>Show your working here. Write final answers on the answer sheet for photo marking.</p>
 ${items.slice(n*10,n*10+10).map(q=>`<div class="printRow">
 <strong>${q.number}</strong><div>${printedStem(q,stem)}${q.cells?table(q):''}</div>
 </div>`).join('')}
 </section>`).join('')+answerPage(s,title,items)
}
