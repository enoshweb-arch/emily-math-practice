import {math,gcd} from './maths.js'
const paths={
 book:'M2 5Q7 3 12 6Q17 3 22 5V20Q17 18 12 21Q7 18 2 20ZM12 6V21',
 test:'M9 5H6Q4 5 4 7V20Q4 22 6 22H18Q20 22 20 20V7Q20 5 18 5H15M9 3H15V7H9ZM8 13L11 16L16 11',
 chart:'M4 20V11H8V20ZM10 20V4H14V20ZM16 20V8H20V20Z',
 clock:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 6V12L16 14',
 reload:'M3 11A9 9 0 1 1 6 19M3 5V11H9',
 pencil:'M4 16L17 3Q18 2 19 3L21 5Q22 6 21 7L8 20L2 22ZM14 6L18 10',
 check:'M4 12L9 17L20 6',
 close:'M6 6L18 18M6 18L18 6',
 bulb:'M9 17Q9 15 7 13C-3 0 27 -2 17 13Q15 15 15 17ZM10 21H14',
 star:'M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z',
 grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
 trophy:'M6 3H18V9A6 6 0 1 1 6 9ZM6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 16V21M7 21H17',
 leaf:'M20 3Q18 5 10 5C-1 6 3 23 13 19Q23 16 20 3ZM3 21L15 10',
}
export const icon=(name,size=20)=>'<svg viewBox="0 0 24 24" width="'+size+'" height="'+size+'" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
const letter=(x,y,s,c='#24473e',z=30)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" stroke="none" font-size="'+z+'" font-family="Nunito,sans-serif" text-anchor="middle" font-weight="700">'+s+'</text>'
const tile=(x,y,a,c,t,ink)=>'<g transform="translate('+x+' '+y+') rotate('+a+' 21 21)"><rect x="0" y="4" width="42" height="42" rx="9" fill="'+ink+'"/><rect width="42" height="42" rx="9" fill="'+c+'"/><path d="M5 10Q5 5 10 5H25" stroke="#fff" opacity=".55" fill="none"/>'+letter(21,30,t,ink,31)+'</g>'
const pie=(x,y,scale,c)=>'<g transform="translate('+x+' '+y+') scale('+scale+')"><circle r="29" fill="#fffdf2"/><path d="M0 0V-29A29 29 0 1 1 -29 0Z" fill="'+c+'"/><path d="M0 29V0H29" fill="none"/></g>'
const art=[
 tile(14,14,-13,'#c4b2ff','x','#493974')+tile(60,43,11,'#a7dfc7','y','#265b52')+letter(86,33,'+','#7e5bc1',32)+letter(37,86,'=','#7e5bc1',28),
 '<g transform="rotate(-9 53 41)"><path d="M38 14H63Q83 14 83 35T63 55H44L26 67L29 54C5 50 7 14 38 14Z" fill="#7dc9fa"/><path d="M27 29H65M27 39H46" stroke="#fff" stroke-width="5"/></g><g transform="rotate(8 78 66)"><path d="M63 43H87C112 43 115 75 97 80L99 92L82 82H63C37 82 37 43 63 43Z" fill="#ffcb61"/>'+letter(76,73,'2x','#704721',27)+'</g>',
 '<g transform="rotate(12 56 52)"><rect x="26" y="10" width="65" height="84" rx="11" fill="#c87956"/><rect x="24" y="6" width="65" height="83" rx="11" fill="#ffae88"/><rect x="32" y="15" width="49" height="21" rx="4" fill="#fffde9"/>'+letter(56,31,'123','#54524e',16)+Array.from({length:9},(_,i)=>'<rect x="'+(32+i%3*17)+'" y="'+(44+Math.floor(i/3)*13.5)+'" rx="2.5" width="12" height="9" fill="'+(i===8?'#ffda56':'#fffdf3')+'" stroke-width="1.8"/>').join('')+'</g>',
 tile(11,11,-9,'#8cddbe','a','#21564c')+tile(64,45,9,'#ffcf67','3','#7b5525')+'<path fill="none" d="M70 16q25 0 24 17l-6-4m6 4 5-7M51 82Q25 85 26 70l-5 6m5-6 6 4"/>',
 '<g transform="rotate(-9 60 50)"><rect x="22" y="9" width="62" height="82" rx="6" fill="#fffef7"/><path d="M34 50H68M34 60H67M34 70H54" stroke="#95add2" stroke-width="4"/>'+letter(53,36,'C =','#336794',22)+'</g><g transform="translate(86 54) rotate(27)"><path fill="#ffcb5a" d="M-7-35H7V25L0 38L-7 25Z"/><path d="M-7 25H7L0 38Z" fill="#fff4d4"/><rect x="-7" y="-37" width="14" height="12" rx="3" fill="#ff9487"/></g>',
 '<g transform="rotate(-7 59 50)"><rect x="7" y="27" width="104" height="50" fill="#fff6ed" rx="15"/>'+letter(59,61,'2(x+3)','#98486e',28)+'<path d="M22 25Q33 2 52 25L46 22M23 22Q60-12 86 24L78 22" fill="none" stroke="#ca567b"/></g>',
 '<g transform="rotate(-9 58 54)"><path fill="#89d5bc" d="M10 25H105V83H10Z"/><path d="M10 72H21V83M66 25V83" stroke-dasharray="4 4"/>'+letter(38,61,'x','#1a5c4d',26)+letter(84,61,'5','#1a5c4d',21)+'</g>',
 pie(40,40,.94,'#ffa494')+pie(80,69,.9,'#ffd65f'),
 '<rect x="18" y="12" width="66" height="66" rx="7" fill="#fff"/><path d="M18 45H84V78H18Z" fill="#ac9de8"/><path d="M18 29H84M18 61H84M35 12V78M51 12V78M68 12V78" fill="none" stroke-width="1.8"/><circle cx="83" cy="68" r="23" fill="#ffe085"/>'+letter(83,77,'%','#835518',25),
 '<g transform="rotate(-12 60 50)"><path d="M14 47L52 11H96Q102 11 102 17V54L63 93Q58 98 52 93L14 57Q9 52 14 47Z" fill="#ffaeaa"/><circle cx="86" cy="27" r="6" fill="white"/>'+letter(56,67,'%','#853946',39)+'</g>',
 tile(10,10,-11,'#ffe394','½','#705126')+tile(64,47,8,'#a9d1fa','⅓','#26557a')+letter(86,34,'×','#26557a'),
 pie(38,53,1.04,'#ffbb55')+pie(82,53,.95,'#ac9de8'),
 '<path d="M12 68Q29 30 50 50T101 55" stroke-dasharray="4 5" stroke-width="4" fill="none"/><ellipse cx="20" cy="79" rx="13" ry="6" fill="#9ad8a1"/><path d="M20 77V22L60 36L20 48Z" fill="#fb957f"/><path d="M88 66Q54 19 88 19T88 66" fill="#fac553"/><circle cx="88" cy="35" r="6" fill="white"/>',
 '<ellipse cx="58" cy="82" rx="51" ry="8" fill="#94d6ca"/><path d="M18 40H98V79Q56 89 18 79Z" fill="#ffd090"/><path d="M18 61Q55 69 98 61" stroke="#fff8ed" stroke-width="8"/><path d="M18 42Q19 31 55 31T98 42V52Q91 64 82 52T65 53T45 53T30 52T18 52Z" fill="#ffada8"/><path d="M52 38V16H63V38" fill="#fffdf4"/><path d="M58 18Q47 15 59 3Q68 18 58 18" fill="#ffd34b"/>',
 '<path d="M39 17Q56 37 75 17L106 34L92 55L83 50V85H30V50L19 55L6 34Z" fill="#8ccbf3"/><path d="M40 19Q57 53 76 19M32 75H81" fill="none" stroke="white" stroke-width="5"/>',
 '<path d="M57 15L105 84H10Z" fill="#bea8f9"/>'+letter(56,65,'x','#514174')+'<path d="M25 43L41 19M74 20L92 46" stroke="#7357b5" stroke-width="2.5"/>'
]
export function drawing(id){return '<svg class="art" aria-hidden="true" viewBox="0 0 118 103" stroke="var(--stroke)" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"><path d="M101 6q1 8 7 8-6 1-7 8-2-7-8-8 6 0 8-8" fill="#ffcc44" stroke="none"/><circle cx="10" cy="79" r="3.1" fill="var(--accent)" opacity=".55" stroke="none"/>'+art[id-1]+'</svg>'}
const chunks=(items)=>'<div class="chunks">'+items.map(([tag,v],i)=>'<div class="piece c'+i%3+'"><small>'+tag+'</small><strong>'+math(v)+'</strong></div>').join('')+'</div>'
function bars(n,d){
 return '<div class="bar" style="--n:'+d+'">'+Array.from({length:d},(_,i)=>'<i class="'+(i<n?'paint':'')+'"></i>').join('')+'</div>'
}
function shape(isTri,a,b,explain){
 let v=isTri?'<path d="M175 15L76 135H287Z" stroke-width="4" stroke="#20836e" fill="#cff2da"/>'+letter(76,65,'(2x + '+a+') cm','#215e53',16)+letter(286,65,'(x + '+b+') cm','#215e53',16)+letter(181,159,'3x cm','#215e53',16):
 '<rect x="45" y="21" width="211" height="105" fill="#cff2da" stroke-width="4" stroke="#20836e"/>'+letter(151,152,a+' cm','#215e53',17)+letter(302,81,b+' cm','#215e53',17)+(explain&&isNaN(+a)?'<path d="M173 23V124" stroke="#20836e" stroke-dasharray="5 4" stroke-width="2"/>'+letter(106,80,'x')+letter(216,80,String(a).match(/\d+/)[0]):'')
 return '<svg class="shape" viewBox="0 0 360 170" aria-label="'+(isTri?'Triangle with sides 2x plus '+a+', x plus '+b+' and 3x':'Rectangle of length '+a+' and width '+b)+' centimetres" role="img">'+v+'</svg>'
}
export function visual(item,explain=true){
 let [type,...args]=item.diagram||[],[a,b,c]=args
 if(!explain&&type!=='rect'&&type!=='tri')return ''
 let content=''
 switch(type){
 case 'tiles':content='<div class="tileline">'+[a,b].map((n,i)=>'<div class="tiles c'+i+'">'+'<i>a</i>'.repeat(n)+'</div>').join('<b>+</b>')+'</div>';break
 case 'chunks':content=chunks(args);break
 case 'equal':content='<b>'+a+' km</b>'+chunks(Array.from({length:b},(_,i)=>['Hour '+(i+1),c+' km']));break
 case 'tickets':content='<div class="tickets">'+('<span>€'+a+'</span>').repeat(3)+'</div><b>3 tickets cost €'+3*a+'</b>';break
 case 'expand':content='<div class="distribution"><b>'+a+'</b><span>x</span><span>'+b+'</span><i>×</i><strong>'+a+'x</strong><strong>'+a*b+'</strong></div>';break
 case 'tri':case 'rect':content=shape(type==='tri',a,b,explain);break
 case 'bars':content='<div class="barrows">'+args.map(([n,d],i)=>'<div><b>'+math((i&&n>0?'+ ':'')+n+'/'+d)+'</b>'+bars(Math.abs(n),d)+'</div>').join('')+'</div>';break
 case 'hundred':content='<div class="hundred">'+'<i></i>'.repeat(a)+'<span></span>'.repeat(100-a)+'</div><b>'+a+' shaded out of 100</b>';break
 case 'percent':content='<b>100% = '+b+'</b><div class="stripe"><div style="width:'+a+'%"></div></div><b>'+a+'% of the whole</b>';break
 case 'product':content=chunks(a.map(([n,d],i)=>['Factor '+(i+1),d===1?n:n+'/'+d]));break
 case 'mixed':content='<div class="mixed">'+bars(c,c).repeat(a)+bars(b,c)+'</div><b>'+a+(a===1?' whole unit and ':' whole units and ')+math(b+'/'+c)+' more'+'</b>';break
 case 'walk':content='<div class="journey"><i></i><b>'+math(a)+' km</b><i></i><b>'+math(b)+' km</b><i></i></div><div class="stops"><span>Home</span><span>School</span><span>Library</span></div>';break
 case 'cake':content='<div class="cakes">'+('<i style="--p:'+a/b*100+'%"></i>').repeat(c)+'</div><b>'+c+' lots of '+math(a+'/'+b)+' kg</b>';break
 case 'shirts':content='<div class="stripe shirts"><div style="width:'+a+'%"></div><div style="width:'+b+'%"></div></div><b>'+a+'% blue · '+b+'% red · the rest white</b>';break
 default:content=chunks([['Start',item.expr||item.steps[0][1]],['Result',item.answer]])
 }
 return '<div class="visual">'+(explain?explainPic(item,content):content)+'</div>'
}

function swapPic(first,last,button,reset='Show the start'){
 return '<div class="switchPic"><div class="before">'+first+'</div><div class="after">'+last+'</div><button aria-pressed="false" data-switch="'+button+'" data-reverse="'+reset+'">'+icon('reload',16)+'<span>'+button+'</span></button></div>'
}
function explainPic(item,picture){
 const [type,a,b,c]=item.diagram||[]
 const label=s=>'<span class="result-tag">'+math(s)+'</span>'
 const row=(...items)=>'<div class="prompt">'+items.map((x,i)=>Array.isArray(x)?'<span class="term c'+x[1]+'">'+math(x[0])+'</span>':math(x)).join('')+'</div>'
 const calc=i=>item.steps[i][1]
 if(type==='tiles'){
  return swapPic(picture,'<div class="tiles c1" style="grid-template-columns:repeat(5,1fr)">'+'<i>a</i>'.repeat(a+b)+'</div>'+label(a+' + '+b+' = '+(a+b)+' copies of a'),'Combine the tiles','Separate the groups')
 }
 if(item.id===1&&['f','c'].includes(item.part)){
  const bits=item.expr.match(/[+-]?\s*\d+[a-z]²?/g).map(s=>s.trim())
  return swapPic(row(...bits.map((v,i)=>[v,i%2])),row([bits[0],0],[bits[2],0])+label(calc(0))+row([bits[1],1],[bits[3],1])+label(calc(1)),'Group matching terms','Show original order')
 }
 if(item.id===1&&item.part==='b')return swapPic(row([item.expr,0]),row([calc(0),1])+label('b means 1b'),'Reveal the hidden 1')
 if(item.id===2){
   const names={'a':'Add to n','b':'Multiply x','c':'Share k','d':'Double m first','e(i)':'Start with Sara','e(ii)':'Count both children','f':'Find the ruler price'}
   return swapPic(chunks([[names[item.part],calc(0)]]),chunks([[item.steps.length>2?'Combine':'Next step',calc(1)]])+label(item.answer),'Build the expression')
 }
 if(type==='rect'&&item.id===7){
  let num=Number(a.match(/\d+/)[0])
  const area='<div>'+shape(false,a,b,true)+'</div>'+row([b+'x',1],'+',[b*num,2])+label('Area in cm²')
  const perim=shape(false,a,b,false).replace('#cff2da','#fff').replace('stroke-width="4"','stroke-width="8" stroke-dasharray="12 3"')+label('Perimeter in cm')+row([a,1],'+',[b,2],'+',[a,1],'+',[b,2])
  return item.part==='c'?swapPic(perim,area,'Shade the area','Trace the perimeter'):swapPic(area,perim,'Trace the perimeter','Shade the area')
 }
 if(type==='tri'){
   return swapPic(picture,row(['2x',0],['+ x',0],['+ 3x',0],'= 6x')+row([a,1],['+ '+b,1],'= '+(a+b))+label('6x + '+(a+b)),'Group the three sides','Show triangle')
 }
 if(type==='bars'){
   const values=item.diagram.slice(1)
   const den=values.reduce((d,[,n])=>d*n/gcd(d,n),1)
   const nums=values.map(([x,y])=>x*den/y)
   if(values.every(([,d])=>d===den)){
      const n=nums.reduce((s,v)=>s+v,0)
      return swapPic(picture,'<div class="barrows">'+bars(n,den)+'</div>'+label(n+' of '+den+' pieces'),'Count the pieces')
   }
   const grid='<div class="barrows">'+nums.map((n,i)=>'<div><b>'+math((i&&n>0?'+ ':'')+n+'/'+den)+'</b>'+bars(Math.abs(n),den)+'</div>').join('')+'</div>'
   return swapPic(picture,grid+'<div class="bars-caption">The amounts are unchanged. Each bar now has '+den+' equal pieces.</div>','Match denominators','Show original slices')
 }
 if(type==='product'&&a[1][1]===1){
  let [[top,bot],[whole]]=a
  const groups='<div class="groups">'+Array.from({length:bot},(_,i)=>'<span class="'+(i<top?'taken':'')+'">'+whole/bot+'</span>').join('')+'</div>'
  return swapPic(groups+label(bot+' groups of '+whole/bot),groups+label('Take '+top+' × '+whole/bot+' = '+item.answer),'Count the green groups')
 }
 if(type==='mixed'){
   let n=a*c+b
   return swapPic(picture,row([a+' × '+c,0],'+',[b,1],'= '+n)+label(n+' pieces of 1/'+c+' = '+n+'/'+c),'Count all the pieces','Show equal bars')
 }
 if(type==='walk')return swapPic(picture,row([a,0],'+',[b,1])+label(item.answer+' km altogether'),'Join both distances')
 if(type==='cake')return swapPic(picture,row([c,0],'×',[a+'/'+b,1],'= '+(c*a)+'/'+b)+label('Flour used in kg'),'Measure the flour')
 if(type==='shirts')return swapPic(picture,label('100% - '+a+'% - '+b+'% = '+(100-a-b)+'%')+label(item.answer+' white shirts'),'Find the white group')
 if(type==='tickets')return swapPic(picture,'<div class="tickets">'+('<span>€'+a+'</span>').repeat(4)+'</div>'+label('4 tickets cost €'+4*a),'Add one ticket','Remove one ticket')
 if(type==='hundred'||type==='percent')return swapPic(picture,label(item.answer+(item.unit||'')),type==='percent'?'Calculate the part':'Show the conversion')
 if(type==='expand')return swapPic(row([item.expr,0]),picture,'Multiply both terms')
 if(type==='equal')return swapPic(label(a+' km in '+b+' hours'),picture,'Split into hours')
 if(item.id===3||item.id===4)return swapPic(row([item.expr,0]),row([calc(0),1])+label(calc(1)),'Replace the letters')
 if(item.id===6)return swapPic(row([item.expr,0]),row([calc(0),1])+label(calc(1)),'Expand the brackets')
 return picture
}

