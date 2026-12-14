import {math,gcd} from './maths.js'
const paths={
 print:'M6 9V3H18V9M6 17H3V9H21V17H18M6 14H18V21H6ZM17 11.5H18',
 sheet:'M5 3H19V21H5ZM8 8H16M8 12H16M8 16H13',
 scan:'M8 3H3V8M16 3H21V8M21 16V21H16M8 21H3V16M7 7H10V10H7ZM14 7H17V10H14ZM7 14H10V17H7ZM14 14H17V17',
 camera:'M3 7H7L9 4H15L17 7H21V20H3ZM16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13',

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
 levels:'M4 20V15h2v5z M11 20V10h2v10z M18 20V4h2v16z',
 lock:'M6 10H18Q20 10 20 12V19Q20 21 18 21H6Q4 21 4 19V12Q4 10 6 10M8 10V7A4 4 0 0 1 16 7V10M12 14V17',
}
export const icon=(name,size=20)=>'<svg viewBox="0 0 24 24" width="'+size+'" height="'+size+'" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
const letter=(x,y,s,c='#172655',z=30)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" stroke="none" font-size="'+z+'" font-family="Nunito,sans-serif" text-anchor="middle" font-weight="700">'+s+'</text>'
export function drawing(id){
 const x=(id-1)%4*100/3,y=Math.floor((id-1)/4)*100/3
 return '<span class="art" aria-hidden="true" style="background-position:'+x+'% '+y+'%"></span>'
}
const chunks=(items)=>'<div class="chunks">'+items.map(([tag,v],i)=>'<div class="piece c'+i%3+'"><small>'+tag+'</small><strong>'+math(v)+'</strong></div>').join('')+'</div>'
function bars(n,d){
 return '<div class="bar" style="--n:'+d+'">'+Array.from({length:d},(_,i)=>'<i class="'+(i<n?'paint':'')+'"></i>').join('')+'</div>'
}
function shape(isTri,a,b,explain){
 let v=isTri?'<path d="M175 15L76 135H287Z" stroke-width="4" stroke="#3564db" fill="#d9e7ff"/>'+letter(76,65,'(2x + '+a+') cm','#173c98',16)+letter(286,65,'(x + '+b+') cm','#173c98',16)+letter(181,159,'3x cm','#173c98',16):
 '<rect x="45" y="21" width="211" height="105" fill="#d9e7ff" stroke-width="4" stroke="#3564db"/>'+letter(151,152,a+' cm','#173c98',17)+letter(302,81,b+' cm','#173c98',17)+(explain&&isNaN(+a)?'<path d="M173 23V124" stroke="#3564db" stroke-dasharray="5 4" stroke-width="2"/>'+letter(106,80,'x')+letter(216,80,String(a).match(/\d+/)[0]):'')
 return '<svg class="shape" viewBox="0 0 360 170" aria-label="'+(isTri?'Triangle with sides 2x plus '+a+', x plus '+b+' and 3x':'Rectangle of length '+a+' and width '+b)+' centimetres" role="img">'+v+'</svg>'
}
export function visual(item,explain=true){
 let [type,...args]=item.diagram||[],[a,b,c]=args
 if(type==='box'||type==='triangle'){
  const tri=type==='triangle'
  const label=(x,y,t)=>letter(x,y,t+' cm','#173c99',16)
  const equal=tri&&typeof a==='number'&&a===b&&b===c
  const body=equal?'<path d="M190 10L115 140H265Z"/>'+label(92,73,a)+label(288,73,b)+label(190,168,c):tri?'<path d="M190 16L87 140H293Z"/>'+label(69,73,a)+label(311,73,b)+label(190,168,c):
   '<rect x="46" y="18" width="214" height="116"/>'+label(153,163,a)+label(318,80,b)
  return '<div class="visual"><svg role="img" aria-label="'+(tri?'Triangle':'Rectangle')+' with lengths in cm, '+args.join(', ')+'" class="shape" viewBox="0 0 380 180" stroke="#3465ea" fill="#dce9ff" stroke-width="3" stroke-linejoin="round">'+body+'</svg><small>Diagram not to scale</small></div>'
 }
 if(!explain&&type!=='rect'&&type!=='tri')return ''
 let content=''
 switch(type){
 case 'route':content='<div class="routeparts">'+a.map((leg,i)=>'<b class="'+(b[i-1]==='-'?'minus':'')+'">'+(i?math(b[i-1])+' ':'')+math(leg)+' km</b>').join('')+'</div>';break
 case 'shares':{
  const colors=['#6293ef','#ad90eb','#ffbb6c']
  content='<div class="stripe">'+b.map(([,n],i)=>'<div style="width:'+100*n/a+'%;background:'+colors[i]+'"></div>').join('')+'</div><div class="keyline">'+b.map(([name,n],i)=>'<b><i style="background:'+colors[i]+'"></i>'+n+' '+name+'</b>').join('')+'</div>'
  break
 }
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
  const perim=shape(false,a,b,false).replace('#d9e7ff','#fff').replace('stroke-width="4"','stroke-width="8" stroke-dasharray="12 3"')+label('Perimeter in cm')+row([a,1],'+',[b,2],'+',[a,1],'+',[b,2])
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
  return swapPic(groups+label(bot+' groups of '+whole/bot),groups+label('Take '+top+' × '+whole/bot+' = '+item.answer),'Count the blue groups')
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

