import {math,esc,rat} from './maths.js?v=4'
const line=(x,y,u,v,c='#aab4ca',w=1)=>`<path d="M${x} ${y}L${u} ${v}" fill="none" stroke="${c}" stroke-width="${w}"/>`
const label=(x,y,t,fs=15,anchor='middle',fill='currentColor')=>`<text x="${x}" y="${y}" font-size="${fs}" text-anchor="${anchor}" fill="${fill}">${esc(t)}</text>`
const table=(head,rows,cls='')=>`<table class="termTable ${cls}"><thead><tr>${head.map(h=>'<th>'+esc(h)+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</tbody></table>`
let serial=0
export function graph(plot,solved=false,paper=false,full=false){
 const {labels,values,keys,type,unit,hide}=plot,uid='ink'+(++serial),stack=type==='stack',trace=type==='line',read=type==='read'
 const draw=read||solved
 const max=stack?Math.max(...values[0].map((v,i)=>v+values[1][i])):Math.max(...values.flat())
 const step=max<=10?1:max<=22?2:5,limit=Math.ceil(max/step)*step
 const n=labels.length,x=51,end=487,dx=(end-x)/n,top=39,bottom=full?375:232,k=(bottom-top)/limit
 const cx=i=>x+dx*(i+.5),cy=v=>bottom-v*k,colour=paper?'#111':'#334061'
 let svg=`<defs><pattern id="${uid}" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M-1 1L1 -1M0 6L6 0M5 7L7 5" stroke="#111" stroke-width="1"/></pattern></defs>`
 svg+=label(8,21,unit,15,'start',colour)
 const palette=paper?['#c6c6c6','url(#'+uid+')']:['#604ccb','#f49e4e']
 if(!trace)keys.forEach((v,j)=>{const a=267+j*112;svg+=`<rect x="${a}" y="7" width="18" height="15" rx="1" stroke="${colour}" fill="${palette[j]}"/>`+label(a+24,20,v,15,'start',colour)})
 for(let i=0;i<=limit;i++){
  const bold=i%step===0
  svg+=line(x,cy(i),end,cy(i),paper?bold?'#888':'#ccc':bold?'#bec9e2':'#e6e9f4',bold?1:.6)
  if(bold)svg+=label(x-8,cy(i)+5,i,14,'end',colour)
 }
 for(let i=0;i<=n*4;i++)svg+=line(x+i*dx/4,top,x+i*dx/4,bottom,i%4===2?'#b9bfce':'#dedfe7',.8)
 svg+=line(x,top,x,bottom,colour,1.8)+line(x,bottom,end,bottom,colour,1.8)
 labels.forEach((name,i)=>{
  svg+=label(cx(i),bottom+22,name,15,'middle',colour)
  if(!draw||trace)return
  values.forEach((row,j)=>{
   if(!solved&&i===hide&&j===1)return
   const h=row[i],w=stack?dx*.44:Math.min(49,dx*.32)
   const start=stack&&j===1?values[0][i]:0
   svg+=`<rect x="${cx(i)+(stack?-.5:j-1)*w}" y="${cy(h+start)}" width="${w}" height="${k*h}" fill="${palette[j]}" stroke="${colour}" stroke-width="1.2"/>`
   if(solved&&k*h>15)svg+=label(cx(i)+(stack?0:j-.5)*w,cy(start+h/2)+4,h,13,'middle',j===0?'white':'#30224c')
  })
 })
 if(trace&&solved){
  svg+=`<polyline points="${values[0].map((v,i)=>cx(i)+','+cy(v)).join(' ')}" fill="none" stroke="#5541c0" stroke-width="3.5"/>`
  values[0].forEach((v,i)=>svg+=`<circle cx="${cx(i)}" cy="${cy(v)}" r="5" fill="#6247cb" stroke="#fff" stroke-width="1.5"/>`+label(cx(i),cy(v)-8,v,14))
 }
 return `<svg class="graph" role="img" aria-label="${esc((draw?'':'Blank grid · ')+type+' chart · '+unit+' · '+labels.map((v,i)=>v+(draw?' '+values.map((row,j)=>keys[j]+' '+(!solved&&i===hide&&j===1?'missing':row[i])).join(', '):'')).join('. '))}" viewBox="0 0 500 ${bottom+32}">${svg}</svg>`
}
function frequencyArt(t,solved){
 const {item,boxes,values,freq,subtotals,which,count,kind,sum}=t
 const heads=['Number of '+item,'Frequency']
 if(!solved)return table(heads,values.map((v,i)=>[v,freq[i]]),'counts')
 const summary=kind!=='count'
 const total=kind==='sum'||kind==='mean'
 const rows=values.map((v,i)=>`<tr data-row="${i}" class="${i===which?'picked':''}">
   <td><button type="button" class="chooseValue" data-freq="${i}" aria-pressed="${i===which}" aria-label="Show the group with ${v} ${item} each">${v}</button></td>
   <td>${freq[i]}</td>${summary?'<td>'+v+' × '+freq[i]+' = <b>'+subtotals[i]+'</b></td>':''}
  </tr>`).join('')
 const totals=kind==='group'?'':`<tfoot><tr><th>Total</th><td>${count}</td>${total?'<td>'+sum+'</td>':''}</tr></tfoot>`
 return `<section class="tallyDemo">
   <p>Choose a value to see its group.</p>
   <table class="termTable solvedCounts"><thead><tr><th>${item[0].toUpperCase()+item.slice(1)}</th><th>Frequency</th>${summary?'<th>Row total</th>':''}</tr></thead><tbody>${rows}</tbody>${totals}</table>
   <div class="tallyBoxes" aria-hidden="true">${values.map((v,i)=>
     ('<span data-value="'+i+'" class="'+(i===which?'lit':'')+'">'+v+'</span>').repeat(freq[i])).join('')}</div>
   <div aria-live="polite" class="tallyCaption">${values.map((v,i)=>`<span data-caption="${i}" ${i===which?'':'hidden'}>${freq[i]} of the ${count} ${boxes} ${freq[i]===1?'holds':'hold'} ${v} ${item}${freq[i]===1?'':' each'}.${summary?'<strong>'+v+' × '+freq[i]+' = '+subtotals[i]+' '+item+'</strong>':''}</span>`).join('')}</div>
  </section>`
}

export function questionArt(q,solved=false,paper=false,full=false){
 let out=''
 if(q.tally)out+=frequencyArt(q.tally,solved)
 if(q.formula)out+=`<div class="formulaLine">P = <span class="frac"><span>${math(q.formula[0])}</span><span>${q.formula[1]}</span></span></div>`
 if(q.match){
  const {names,defs}=q.match
  out+=table(['Words','Definitions'],names.map((n,i)=>[(i+1)+'. '+n,solved?defs[q.fields[i].answer.charCodeAt(0)-97].replace(/^./,s=>s.toUpperCase()):'abcd'[i]+') '+defs[i]]),'matches')
  if(paper)out+='<div class="matchLine">'+names.map((n,i)=>'<span>'+(i+1)+') ..........</span>').join('')+'</div>'
 }
 if(q.grid){
  const {head,rows,all,missing}=q.grid
  out+=table(['',...head],all.map((row,i)=>[rows[i],...row.map((v,j)=>{
    const at=missing.findIndex(([a,b])=>i===a&&j===b)
    return at===-1?v:solved?'<strong>'+v+'</strong>':'<span class="gapCell">'+q.fields[at].name+'</span>'
   })]),'frequency')
 }
 if(q.plot){
  if(q.plot.type==='line')out+=full?table(['Day','Customers'],q.plot.labels.map((day,i)=>[day,q.plot.values[0][i]]),'lineData'):table(['Day',...q.plot.labels],[['Visitors',...q.plot.values[0]]],'lineData')
  out+=graph(q.plot,solved,paper,full)
 }
 if(paper&&q.cells)out+=table(q.cells.map(f=>f.name),[q.cells.map((f,i)=>i===q.given?math(f.answer)+f.unit:'')],'conversion')
 return out?'<div class="termArt">'+out+'</div>':''
}
const tileList=arr=>'<div class="tileFlow">'+arr.map(v=>'<b>'+math(v)+'</b>').join('<i>→</i>')+'</div>'
function blocks(n,d){
 return '<div class="ratioBar" style="--units:'+d+'"><span style="width:'+100*n/d+'%"></span></div>'
}
export function visual(q,explain=true){
 if(!explain)return questionArt(q)
 let v=''
 if(q.plot||q.grid||q.match||q.tally)v=questionArt(q,true)
 else if(q.stats){
  const {ordered,mode,asks}=q.stats,n=ordered.length
  v='<div class="ordered">'+ordered.map((a,i)=>'<b class="'+(asks.includes(2)&&Math.abs(i-(n-1)/2)<1?'middle ':'')+(asks.includes(0)&&a===mode?'mode ':'')+(asks.includes(1)&&(i===0||i===n-1)?'end':'')+'">'+a+'</b>').join('')+'</div><small>'+[asks.includes(2)?'Shaded centre for median':'',asks.includes(0)?'Underline for mode':'',asks.includes(1)?'Outlined ends for range':''].filter(Boolean).join(' · ')+'</small>'
 }else if(q.factors){
  const {left,right,common,small}=q.factors
  const row=xs=>'<div class="factorRow">'+xs.map((n,i)=>'<b class="'+(xs.slice(0,i+1).filter(t=>t===n).length<=common.filter(t=>t===n).length?'shared':'')+'">'+n+'</b>').join(' × ')+'</div>'
  v=row(left)+row(right)+'<small>'+(small?'Multiply the highlighted factors in one row.':'Use the highlighted factors once, then every plain factor in both rows.')+'</small>'
 }else if(q.root){
  const {k,n,near}=q.root,pt=30+300*(Math.sqrt(n)-k)
  v=`<svg viewBox="0 0 360 112" class="numberLine">${line(30,60,330,60,'#4e4085',2)}${Array.from({length:11},(_,i)=>line(30+i*30,53,30+i*30,68,'#705dc4',2)).join('')}${label(30,92,k,18)}${label(330,92,k+1,18)}<circle cx="${pt}" cy="60" r="7" fill="#e88637"/>${label(Math.min(291,Math.max(69,pt)),31,'√'+n+' ≈ '+near,18)}</svg>`
 }else if(q.pieces){
  const [whole,n,d]=q.pieces
  v='<div class="wholeRows">'+blocks(d,d).repeat(Math.min(whole,3))+(whole>3?'<small>+ '+(whole-3)+' more whole bars</small>':'')+blocks(n,d)+'</div><strong>'+whole+' whole units + '+math(n+'/'+d)+'</strong>'
 }else if(q.product&&q.product[0]<q.product[1]&&q.product[2]<q.product[3]){
  const [a,b,c,d]=q.product
  v=`<div class="areaModel" style="grid-template-columns:repeat(${b},1fr)">${Array.from({length:b*d},(_,i)=>'<i class="'+(i%b<a?i<c*b?'both':'first':i<c*b?'second':'')+'"></i>').join('')}</div><small>Overlap · ${a*c} of ${b*d} equal pieces</small>`
 }else if(q.share)v=blocks(...q.share)+tileList(q.tiles||[q.share.join('/'),q.answer])
 else if(q.diagram?.[0]==='bars')v='<div class="wholeRows">'+q.diagram.slice(1).map(([m,n])=>'<b>'+math(m+'/'+n)+'</b>'+blocks(Math.abs(m),n)).join('')+'</div>'
 else v=tileList(q.tiles||[q.expr||q.steps[0][1],q.steps[0][1],q.answer].filter((v,i,a)=>a.indexOf(v)===i))
 return '<div class="visual termVisual">'+v+'</div>'
}
export const workedArt=q=>q.plot||q.grid||q.match||q.tally?questionArt(q,true):''


export function drawing(id){
 const title=['','µ','x̄','HCF','LCM','','M','','','','','√n','x²','p + q','P =','÷','±','','','×','%','%','(x)','cm','×','']
 const theme=[['#6567f1','#372885','#efeaff'],['#26a9e3','#2054ae','#e1f4ff'],['#f5a342','#cb561b','#fff1d2']][(id+2)%3]
 const [light,dark,pale]=theme,uid='tile'+(++serial),fill='url(#'+uid+')'
 const box=(x,y,w,h,col,rx=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${col}"/>`
 let art=''
 if([1,2,6,7,8,9,10].includes(id)){
  if(id===10)art='<path d="M12 72L41 40L68 62L98 21" stroke="'+dark+'" fill="none" stroke-width="7" stroke-linecap="round"/>'+[[12,72],[41,40],[68,62],[98,21]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="8" fill="#ffb553" stroke="white" stroke-width="3"/>`).join('')
  else art=Array.from({length:4},(_,j)=>{
   const h=21+(id*9+j*41)%54
   return box(12+j*23,91-h,17,h,j%2&&id===7?'#ffb75a':fill,5)+(id===8?box(12+j*23,91-h,17,h*.48,'#feab51',4):'')
  }).join('')+line(9,94,105,94,dark,3)
 }else if(id===26){
  art=box(11,14,91,87,dark,14)+box(11,10,91,86,fill,14)+box(19,18,75,15,'#f8cb75',5)
  for(let i=0;i<3;i++){
   art+=box(20,40+17*i,23,11,'#ffffff',3)+box(51,40+17*i,[25,42,16][i],'#e6f4ff',3)
  }
 }else if(id===5){
  art=box(10,18,92,76,fill,9)+Array.from({length:9},(_,i)=>box(16+i%3*29,25+Math.floor(i/3)*22,23,16,i<3?'#ffc068':'#fff',3)).join('')
 }else if([15,16,17,18,19,24,25].includes(id)){
  const pct=[.5,.75,.66,.25][id%4]
  art=`<circle cx="56" cy="59" r="40" fill="${dark}"/><circle cx="56" cy="54" r="40" fill="#fff"/><circle cx="56" cy="54" r="20" fill="none" stroke="${fill}" stroke-width="40" stroke-dasharray="${125.664*pct} 126" transform="rotate(-90 56 54)"/>`+line(56,14,56,94,'white',2)+line(16,54,96,54,'white',2)
 }else{
  art=box(15,21,84,78,dark,19)+box(15,14,84,78,fill,19)+label(57,65,title[id],title[id].length>=3?28:40,'middle','white')
 }
 return `<svg class="art semIcon" viewBox="0 0 112 112" aria-hidden="true"><defs><linearGradient id="${uid}" x2=".4" y2="1"><stop stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs><circle cx="56" cy="56" r="51" fill="${pale}"/><g transform="rotate(${id%2?-6:6} 56 56)" font-weight="700">${art}</g></svg>`
}
export const banner=`<svg viewBox="0 0 445 250" aria-hidden="true">
 <defs>
 <linearGradient id="glass" x2="0.35" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#d6daff"/></linearGradient>
 <linearGradient id="violet" x2=".25" y2="1"><stop stop-color="#978aff"/><stop offset="1" stop-color="#4534ce"/></linearGradient>
 <linearGradient id="sky" x2=".4" y2="1"><stop stop-color="#97e7ff"/><stop offset="1" stop-color="#1983ef"/></linearGradient>
 <linearGradient id="gold" x2=".2" y2="1"><stop stop-color="#fff2b0"/><stop offset="1" stop-color="#ff9046"/></linearGradient>
 </defs>
 <ellipse cx="227" cy="135" rx="206" ry="62" transform="rotate(-17 227 135)" fill="none" stroke="#cbc7ff" opacity=".58"/>
 <g transform="translate(103 27) rotate(-8 117 90)">
 <rect x="3" y="12" width="228" height="172" rx="26" fill="#afadf9"/>
 <rect width="228" height="174" rx="25" fill="url(#glass)"/>
 <g fill="none" stroke="#a9b9e8" stroke-opacity=".6"><path d="M23 45H205M23 78H205M23 111H205M23 144H205M45 25V144M90 25V144M135 25V144M180 25V144"/></g>
 <rect x="31" y="99" width="29" height="45" rx="6" fill="url(#violet)"/><rect x="76" y="73" width="29" height="71" rx="6" fill="url(#sky)"/><rect x="121" y="90" width="29" height="54" rx="6" fill="url(#violet)"/><rect x="166" y="45" width="29" height="99" rx="6" fill="url(#gold)"/>
 <path d="M45 75L90 46L135 63L180 24" fill="none" stroke="#42389e" stroke-width="5" stroke-linejoin="round"/>
 ${[[45,75],[90,46],[135,63],[180,24]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" stroke="#fff" stroke-width="3" fill="#6652df"/>`).join('')}</g>
 <g transform="translate(66 160) rotate(12)"><circle cy="8" r="46" fill="#2941ac"/><circle r="46" fill="url(#sky)"/><path d="M4 -5V-54A49 49 0 0 1 53 -5Z" fill="url(#gold)"/></g>
 <g transform="translate(320 133) rotate(13 45 45)"><rect width="87" height="85" rx="23" y="7" fill="#4739a5"/><rect width="87" height="85" rx="23" fill="url(#gold)"/><text x="43" y="62" text-anchor="middle" fill="#503594" font-size="54" font-weight="700">%</text></g>
 <circle cx="48" cy="66" r="10" fill="url(#gold)"/><circle cx="376" cy="77" r="14" fill="url(#sky)"/>
 </svg>`

