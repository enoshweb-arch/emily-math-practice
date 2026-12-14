import {newSheet,readSheet,paperID,paperURL,printPages} from './paper.js?v=3'
import {qrSVG} from './qr.js'
import {sync,mergeResults,deviceCode} from './sync.js?v=3'
import {createSet,materialize} from './drills.js?v=3'
import {generate} from './content.js'
import {esc,math,fields,grade} from './maths.js?v=3'
import {drawing,icon,visual} from './art.js?v=3'

const root=document.getElementById('app'), modal=document.getElementById('modal')
const $=s=>document.querySelector(s)
const original=generate()
const storeKey='meadow.v1'
let state={history:[],practice:null,test:null,last:1},memoryOnly=false
try{state=JSON.parse(localStorage.getItem(storeKey))||state}catch{memoryOnly=true}
state.sheets??={}
function save(){
 try{localStorage.setItem(storeKey,JSON.stringify(state))}
 catch{memoryOnly=true;toast('Progress is only available until you close this page.')}
}
const colours=['lilac','sky','apricot','azure','blue','pink','azure','apricot','lilac','pink','sky','apricot','azure','pink','blue','lilac']
const colour=id=>colours[id-1]
let filter='All topics',tick,noticeTime,example=0
function toast(msg){$('#notice').textContent=msg;clearTimeout(noticeTime);noticeTime=setTimeout(()=>$('#notice').textContent='',3500)}
const mark=n=>n+' mark'+(n===1?'':'s')
const stage=q=>q.rank<4?'Warm-up':q.rank<8?'Core skills':'Challenge'
const btn=(label,fn,cls='primary',ic='')=>'<button class="btn '+cls+'" data-do="'+fn+'">'+(ic?icon(ic):'')+label+'</button>'
const go=(text,hash,cls='primary',ic='')=>'<a class="btn '+cls+'" href="#'+hash+'">'+(ic?icon(ic):'')+text+'</a>'
const question=(q)=>q.practice?'Exercise '+q.number:'Question '+q.id+(q.part?' ('+q.part+')':'')
const best=id=>Math.max(-1,...state.history.filter(h=>h.mode==='practice'&&h.topic===id&&!h.keys).map(h=>h.pct))
const done=()=>original.filter(t=>best(t.id)>=0).length
const progress=(n,d)=>'<div class="track"><div style="width:'+100*n/d+'%"></div></div>'
function page(name,active='home'){
 clearInterval(tick)
 currentPaper=null;photoRows=null;readingPhoto=false
 if(modal.open)modal.close()
 document.title=(name?name+' | ':'')+'Maths Meadow'
 $('nav').innerHTML=[['home','Lessons','book'],['mock','Mock test','test'],['progress','My progress','chart']].map(([h,t,i])=>'<a href="#'+h+'" '+(active===h?'aria-current="page"':'')+'>'+icon(i)+t+'</a>').join('')
 window.scrollTo(0,0)
}
const subnav=(right='')=>'<div class="subnav"><a href="#home">'+icon('grid',17)+' All lessons</a>'+right+'</div>'
function home(){
 page('')
 let next=original.find(t=>t.id>=state.last&&best(t.id)<0)||original.find(t=>best(t.id)<0)||original[0]
 root.innerHTML='<section class="hero"><div class="hero-bg"></div><div class="hero-copy"><h1>Let’s practise maths</h1><p>10 practice exercises or a 20-question worksheet.</p><div class="actions">'+(state.practice?go('Resume practice','practice','primary','pencil'):go(done()?'Keep learning':'Start learning','learn/'+next.id,'primary','book'))+go(state.test?'Resume mock test':'Take mock test','mock','light','test')+'</div></div></section>'+
 '<div class="section-title"><h2>Choose a topic</h2><div class="completion">'+progress(done(),16)+'<span>'+done()+' of 16 complete</span></div></div>'+
 '<div class="filters" role="group" aria-label="Filter topics">'+['All topics','Algebra','Fractions','Percentages','Geometry','Word problems'].map(x=>'<button data-do="filter:'+x+'" aria-pressed="'+(x===filter)+'">'+x+'</button>').join('')+'</div>'+
 '<div class="cards"></div><footer>'+icon('lock',17)+' '+(memoryOnly?'Progress is available for this session.':'Scores are backed up privately. Unfinished work stays on this device.')+'</footer>'
 cards()
}
function cards(){
 $('.cards').innerHTML=original.filter(t=>filter==='All topics'||t.category===filter||(filter==='Algebra'&&[7,16].includes(t.id))||(filter==='Fractions'&&[9,13,14,15].includes(t.id))||(filter==='Percentages'&&t.id===15)||(filter==='Word problems'&&[2,3,5,10].includes(t.id))).map(t=>{
   const score=best(t.id)
   return '<a class="card '+colour(t.id)+'" href="#learn/'+t.id+'"><div class="card-body"><div class="badge">Question '+String(t.id).padStart(2,'0')+'</div><h3>'+t.title+'</h3><div class="meta">'+icon('levels',17)+' 10 practice · 20 on paper'+(score>=0?'<i></i>Best '+score+'%':'')+'</div></div>'+drawing(t.id)+'</a>'
 }).join('')
}
function heading(t,sub=''){
 return '<div class="lessonhead '+colour(t.id)+'"><div><span class="eyebrow">Question '+t.id+' &nbsp;·&nbsp; '+t.category+'</span><h1>'+t.title+'</h1>'+(sub?'<p>'+sub+'</p>':'')+'</div>'+drawing(t.id)+'</div>'
}
function working(q){
 return '<ol class="steps">'+q.steps.map(([why,line])=>'<li><div>'+esc(why)+'<div class="calc">'+math(line)+'</div></div></li>').join('')+'</ol>'
}
function table(q){
 return '<div class="cells">'+q.cells.map((f,i)=>'<div><small>'+f.name+'</small><b>'+((q.given===i)?math(f.answer)+(f.unit||''):'?')+'</b></div>').join('')+'</div>'
}
const stem=(q,draw=false)=>'<div class="problem">'+math(q.p)+'</div>'+(q.expr?'<div class="expression">'+math(q.expr)+'</div>':'')+(draw?visual(q,false):'')
function lesson(id,index=0){
 const t=original[id-1],q=t?.items[index]
 if(!q)return jump('home')
 page(t.title)
 example=index
 state.last=id;save()
 root.innerHTML='<div class="reading lessonPage">'+subnav('<div class="actions">'+sheetButton(id,'secondary compact')+btn(state.practice?.topic===id&&!state.practice.keys&&state.practice.draws?'Resume practice':'Start practice','start:'+id,'primary compact','pencil')+'</div>')+
 heading(t,t.intro)+'<div class="tip">'+icon('bulb',23)+'<div>'+esc(t.rule)+'</div></div>'+
 '<section class="panel example"><div class="between"><h2>Worked example'+(t.items.length>1?'s':'')+'</h2><span class="muted">'+(index+1)+' of '+t.items.length+'</span></div>'+
 (t.items.length>1?'<div class="partnav" aria-label="Examples">'+t.items.map((v,i)=>'<button aria-pressed="'+(i===index)+'" data-do="example:'+i+'">'+v.part+'</button>').join('')+'</div>':'')+
 '<div class="exgrid"><div><div class="eyebrow">'+question(q)+'</div>'+stem(q)+(q.cells?table(q):'')+visual(q)+'</div><div><h3>How to solve it</h3>'+working(q)+
 '<div class="answer">'+icon('check')+'<span>'+formatAnswer(q)+'</span></div></div></div>'+
 (t.items.length>1?'<div class="controls">'+(index?btn('Previous example','example:'+(index-1),'text'):'<span></span>')+(index+1<t.items.length?btn('Next example','example:'+(index+1),'secondary') :'<span></span>')+'</div>':'')+'</section>'+
 '<div class="endrow"><p>10 practice exercises or a printable set of 20</p><div class="actions">'+sheetButton(id)+btn(state.practice?.topic===id&&!state.practice.keys&&state.practice.draws?'Resume practice':'Start practice','start:'+id,'primary','pencil')+'</div></div></div>'
}
function formatAnswer(q){return (q.prefix?q.prefix+' = ':'')+(q.unit==='€'?'€':'')+math(q.answer)+(q.unit&&q.unit!=='€'?' '+q.unit:'')}
function mock(){
 page('Mock test','mock')
 if(state.test)return test()
 root.innerHTML='<div class="reading narrow">'+subnav()+'<section class="panel startbox"><div class="badge azure">Full paper</div><h1>Mock test</h1><p>Work through all 16 questions at your own pace or try the 70-minute timer. Each new test mixes different tasks and numbers. You can change your answers before handing it in.</p>'+
 '<div class="stats"><div><b>16</b> questions</div><div><b>69</b> parts</div><div><b>100</b> marks</div></div>'+
 '<label class="choice timerchoice"><input type="checkbox" id="timed"><span><b>Use a 70-minute timer</b><small>Time runs while you are away. Your answers are submitted when the timer ends.</small></span></label>'+
 '<div class="tip">'+icon('pencil')+'<div>Show your working on paper. The site scores final answers and shows the steps after you finish.</div></div>'+btn('Start mock test','begin','primary','test')+'</section></div>'
}
function jump(hash){
 if(location.hash==='#'+hash)router()
 else location.hash=hash
}
const cache=new WeakMap()
function dataFor(s){
 if(!cache.has(s))cache.set(s,materialize(s))
 return cache.get(s)
}
const listFor=(s,data=dataFor(s))=>data.flatMap(t=>t.items).filter(q=>s.keys?s.keys.includes(q.key):!s.topic||s.topic===q.id)
const answers=(s,q)=>s.answers[q.key]||[]
const filled=(s,q)=>fields(q).every((f,i)=>!!answers(s,q)[i]?.trim())
const score=(s,q)=>grade(q,answers(s,q))
function newSession(mode,topic,source=null,keys=null,timed=false,avoid=null){
 const started=Date.now()
 const seed=source?source.seed:(crypto.getRandomValues(new Uint32Array(1))[0]||1)
 const past=[...new Set([state[mode],avoid,...state.history])]
 const draws=source?source.draws:createSet(seed,topic,past)
 const s={mode,topic,seed,draws,keys,...(source?.worksheet?{worksheet:true}:{}),started,deadline:timed?started+4200000:0,at:0,answers:{},work:{},checked:false}
 state[mode]=s;save();jump(mode)
}
function requestPractice(id,force=false){
 if(!force&&state.practice?.topic===id&&!state.practice.keys&&state.practice.draws)return jump('practice')
 const next=()=>newSession('practice',id)
 if(state.practice)confirmBox('Start new practice?','This will replace your unfinished practice. Completed scores will stay in My progress.','Start new practice',next)
 else next()
}
let proceed
function confirmBox(title,body,label,cb){
 proceed=cb
 modal.innerHTML='<h2 id="dialogTitle">'+title+'</h2><p>'+body+'</p><div class="actions">'+btn('Go back','close','secondary')+btn(label,'confirm')+'</div>'
 modal.showModal()
}
function input(q,s,locked=false){
 let values=answers(s,q)
 const textbox=(f,i)=>{
 const aria=question(q)+' '+(f.name||'answer')
 let placeholder=q.cells?'?':q.kind==='improper'?'e.g. 7/3':q.id===9&&q.kind==='fraction'?'e.g. 2/5':q.kind==='fraction'||q.kind==='mixed'?'e.g. 2/5 or 1 2/5':'Your answer'
 return '<div class="inputbox">'+(q.prefix?'<b>'+q.prefix+' =</b>':'')+(f.unit==='€'?'<b>€</b>':'')+
 '<input type="text" inputmode="'+(f.kind==='decimal'||f.unit==='%'||([3,10,15,16,7].includes(q.id)&&!q.kind)?'decimal':'text')+'" autocomplete="off" spellcheck="false" autocapitalize="none" aria-label="'+aria+'" data-q="'+q.key+'" data-i="'+i+'" placeholder="'+placeholder+'" value="'+esc(values[i])+'" maxlength="80" '+(locked?'readonly':'')+'>'+
 (f.unit&&f.unit!=='€'?'<b>'+f.unit+'</b>':'')+'</div>'
 }
 let field
 if(q.cells){let j=0;field='<div class="cells">'+q.cells.map((f,i)=>'<div><small>'+f.name+'</small>'+(i===q.given?'<b>'+math(f.answer)+(f.unit||'')+'</b>':textbox(f,j++))+'</div>').join('')+'</div>'}
 else field=textbox(q,0)
 const keys=['algebra','simplify'].includes(q.kind)?['+','−','×','²','/','(',')']:['fraction','mixed','improper'].includes(q.kind)?['/','space']:q.id===4?['−']:[]
 return '<div class="inputrow">'+field+(!locked&&keys.length?'<div class="keys">'+keys.map(k=>'<button type="button" tabindex="-1" data-symbol="'+k+'">'+k+'</button>').join('')+'</div>':'')+'</div>'
}
const showWork=(q,s,disabled)=>'<details class="scratch" '+(disabled&&s.work[q.key]?'open':'')+'><summary>My working <span>(optional)</span></summary><textarea aria-label="Working for '+question(q)+'" '+(disabled?'readonly':'')+' data-work="'+q.key+'" rows="3" maxlength="1000" placeholder="Write the steps you would show on paper.">'+esc(s.work[q.key])+'</textarea></details>'
function feedback(q,s){
 const g=score(s,q)
 const messages=g.checks.map((x,i)=>x.ok?'':'<p>'+(q.fields?'<b>'+q.fields[i].name+'</b> · ':'')+esc(x.why)+'</p>').join('')
 return '<div role="status" class="feedback '+(g.ok?'good':'fix')+'"><h3>'+icon(g.ok?'check':'bulb')+(g.ok?'Correct!':'Let’s work it out')+'</h3>'+messages+'<div class="solution"><strong>Answer</strong> '+formatAnswer(q)+'</div></div>'+
 '<details class="walkthrough" '+(!g.ok?'open':'')+'><summary>Step-by-step solution</summary>'+(q.diagram&&!['rect','tri','box','triangle'].includes(q.diagram[0])?visual(q):'')+working(q)+'</details>'
}
function practise(){
 const s=state.practice
 if(!s)return jump('home')
 const data=dataFor(s),items=listFor(s,data),q=items[s.at],t=data[q.id-1]
 page('Practice')
 root.innerHTML='<div class="reading narrow">'+subnav((s.topic?'<div class="actions">'+sheetButton(s.topic,'secondary compact')+btn('New set','refresh','secondary compact','reload')+'</div>':go('My progress','progress','text','chart')))+
 '<div class="practice-title"><span class="eyebrow">'+(s.keys?'Retry mistakes':'Question '+q.id+' · Topic practice')+'</span><h1>'+t.title+'</h1></div>'+
 '<div class="practice-progress">'+progress(s.at+(s.checked?1:0),items.length)+'<strong>'+(s.at+1)+' of '+items.length+'</strong></div>'+
 '<section class="panel problem-box"><div class="between"><span class="badge '+colour(q.id)+'">'+question(q)+'</span><small>'+(q.rank?stage(q)+' · ':'')+mark(q.points)+'</small></div>'+
 stem(q,true)+input(q,s,s.checked)+showWork(q,s,s.checked)+(s.checked?feedback(q,s):'')+
 '<div class="controls">'+(s.checked?go('Review lesson','learn/'+q.id+'/'+(q.example??q.key.split(':')[1]),'text','book')+btn(s.at===items.length-1?'See score':'Next exercise','next'):btn('I’m stuck','stuck','text','bulb')+btn('Check answer','check','primary','check'))+'</div></section>'+
 '<p class="footnote">Write out your steps. Only the final answer counts towards your practice score.</p></div>'
 if(s.checked)$('.feedback').scrollIntoView({block:'nearest'})
}
function checkPractice(skip=false){
 const s=state.practice
 if(!s||s.checked)return
 const item=listFor(s)[s.at]
 if(!skip&&!filled(s,item)){
   $('.inputbox input:not([readonly])')?.focus();toast('Enter an answer in every box or choose “I’m stuck”.');return
 }
 s.checked=true;save();practise()
}
function test(){
 const s=state.test
 if(!s)return jump('mock')
 if(expired())return
 page('Mock test','mock')
 const data=dataFor(s),t=data[s.at]
 root.innerHTML='<div class="reading exam">'+
 '<div class="between examhead"><h2>Mock test</h2><div class="actions"><div class="time">'+(s.deadline?icon('clock')+'<strong id="timer"></strong>' :'Untimed')+'</div>'+btn('New test','freshmock','secondary compact','reload')+'</div></div>'+
 '<div class="testnav"><div class="between"><b id="count"></b>'+btn('Hand in test','submit','secondary compact')+'</div><div class="partnav">'+data.map((v,i)=>'<button aria-label="Question '+v.id+'" data-do="testpart:'+i+'" aria-pressed="'+(s.at===i)+'">'+v.id+'</button>').join('')+'</div></div>'+
 heading(t,mark(t.marks))+'<div class="tip">'+icon('pencil',18)+'<div>Show your working on paper or use the space below. Only final answers are marked.</div></div>'+
 t.items.map(q=>'<section class="panel question"><div class="between"><span class="eyebrow">'+question(q)+'</span><small>'+mark(q.points)+'</small></div>'+stem(q,true)+input(q,s)+showWork(q,s,false)+'</section>').join('')+
 '<div class="between navend">'+(s.at?btn('Previous question','testpart:'+(s.at-1),'secondary'):go('Save & leave','home','secondary'))+btn(s.at===15?'Hand in test':'Next question',s.at===15?'submit':'testpart:'+(s.at+1))+'</div></div>'
 updateProgress(s)
 if(s.deadline){timer();tick=setInterval(timer,1000)}
}
function updateProgress(s){
 const data=dataFor(s)
 $('#count').textContent=data.flatMap(t=>t.items).filter(q=>filled(s,q)).length+' of 69 parts answered'
 document.querySelectorAll('.testnav .partnav button').forEach((btn,i)=>btn.classList.toggle('ready',data[i].items.every(q=>filled(s,q))))
}
function expired(){
 if(state.test?.deadline&&Date.now()>=state.test.deadline){
  if(modal.open)modal.close()
  state.test.timeUp=true;finish('test');return true
 }
 return false
}
function timer(){
 if(expired()||!$('#timer'))return
 let secs=Math.ceil((state.test.deadline-Date.now())/1000)
 $('#timer').textContent=Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0')
}
function submit(){
 const blank=listFor(state.test).filter(q=>!filled(state.test,q)).length
 confirmBox('Hand in your test?',blank?blank+' of 69 parts are incomplete. Empty boxes receive no marks. You can go back to finish them.':'All 69 parts have answers. Once you hand in, you can review your score and try any mistakes again.','Hand in test',()=>finish('test'))
}
function finish(mode,s=state[mode]){
 if(!s)return
 const items=listFor(s)
 s.earned=items.reduce((a,q)=>a+score(s,q).marks,0)
 s.total=items.reduce((a,q)=>a+q.points,0)
 s.pct=Math.round(1000*s.earned/s.total)/10
 s.finished=Date.now()
 state.history.unshift(s);state.history=state.history.slice(0,60);if(state[mode]===s)state[mode]=null
 save();jump('result/'+s.finished);syncHistory()
}

const nameOf=s=>s.keys?'Mistake review':s.worksheet?'Worksheet '+paperID(s)+' · '+original[s.topic-1].title:s.topic?'Q'+s.topic+' · '+original[s.topic-1].title:'Mock test · '+(s.seed?'Fresh questions':'Original numbers')
function wrong(s){return listFor(s).filter(q=>!score(s,q).ok)}
function review(q,s){
 const g=score(s,q)
 const lines=fields(q).map((f,i)=>(f.name?f.name+' ':'')+(esc(answers(s,q)[i])||'blank')).join(' · ')
 return '<details class="review '+(g.ok?'correct':'incorrect')+'"><summary><span>'+icon(g.ok?'check':'bulb',18)+question(q)+'</span><span>'+g.marks+' / '+q.points+'</span></summary><div class="detail">'+stem(q,true)+(q.cells?table(q):'')+'<p class="submitted">Your answer &nbsp; <b>'+lines+'</b></p>'+(s.work[q.key]?'<div class="memo">'+esc(s.work[q.key])+'</div>':'')+feedback(q,s)+go('Review lesson','learn/'+q.id+'/'+(q.example??q.key.split(':')[1]),'text','book')+'</div></details>'
}
function results(id){
 const s=state.history.find(h=>h.finished===id)
 if(!s)return jump('progress')
 page('Your score','progress')
 const items=listFor(s),miss=wrong(s),ids=[...new Set(items.map(q=>q.id))]
 let first=miss[0]?.id,after=s.topic<16?s.topic+1:1
 root.innerHTML='<div class="reading narrow">'+subnav(go('My progress','progress','text','chart'))+
 '<section class="panel scorebox"><div class="ring" style="--percent:'+s.pct+'%"><b>'+s.pct+'%</b></div><div><div class="eyebrow">'+nameOf(s)+'</div><h1>'+(s.timeUp?'Time’s up':!miss.length?'Full marks!':s.pct>=80?'Nearly there!':'Let’s build on this')+'</h1><p>You earned <b>'+s.earned+' out of '+s.total+' marks</b>. '+(first?'Review '+(s.topic?'the steps below':'Question '+first+' first')+' and try the missed parts again.':'You got every part right. Try it again with new numbers.')+'</p></div>'+
 '<div class="actions">'+(miss.length?btn('Retry mistakes ('+miss.length+')','retry:'+id,'primary','pencil'):s.topic?go('Next lesson','learn/'+after,'primary','book'):'')+btn(s.worksheet?'New worksheet':!s.topic?'New mock test':'New practice set','reset:'+id,miss.length||s.topic?'secondary':'primary','reload')+'</div></section>'+
 '<p class="footnote">Scores use final answers. Your teacher may also give marks for working.</p><p class="syncnote" aria-live="polite" data-sync-state>'+esc(memoryOnly?'Results are available for this session.':syncStatus)+'</p>'+
 '<div class="between reviewtitle"><h2>Answer review</h2>'+(miss.length&&miss.length!==items.length?'<label class="only"><input type="checkbox" id="only"> Mistakes only</label>':'')+'</div>'+
 ids.map(i=>{
  const group=items.filter(q=>q.id===i),marks=group.reduce((a,q)=>a+score(s,q).marks,0),total=group.reduce((a,q)=>a+q.points,0)
  return '<section class="panel revgroup '+(marks===total?'allgood':'')+'"><div class="between"><h3>'+i+'. '+original[i-1].title+'</h3><b>'+marks+'/'+total+'</b></div>'+group.map(q=>review(q,s)).join('')+'</section>'
 }).join('')+'</div>'
 $('.review.incorrect')?.setAttribute('open','')
}
let syncStatus='Finish a set to back up your scores.',syncBusy=false,syncPending=false
function syncNote(text){
 syncStatus=text
 document.querySelectorAll('[data-sync-state]').forEach(el=>el.textContent=text)
}
function cloudBox(){
 if(memoryOnly)return ''
 return '<section class="cloudbox"><div class="between"><h3>'+icon('lock')+' Private backup</h3>'+btn('Sync now','sync','text','reload')+'</div><p aria-live="polite" data-sync-state>'+esc(syncStatus)+'</p><details><summary>Connect another device</summary><p>Use the same private code on both devices to combine their results. Anyone with the code can view your scores and answers. Keep it private.</p><div class="actions">'+btn('Show my code','reveal','secondary compact')+btn('Enter a code','connect','secondary compact')+'</div></details></section>'
}
async function syncHistory(linkCode=null){
 if(memoryOnly)return
 if(syncBusy){if(linkCode)toast('Wait for the current backup to finish.');else syncPending=true;return}
 syncBusy=true
 syncNote('Checking for new scores…')
 try{
  const rows=await sync(state.history.slice(),linkCode)
  if(!rows){syncNote('Finish a set to back up your scores.');return}
  const next=mergeResults(state.history,rows)
  const changed=next.map(r=>r.finished).join()!==state.history.map(r=>r.finished).join()
  state.history=next
  save()
  syncNote('Scores and answers synced with encrypted backup.')
  if(changed||linkCode){
   if(location.hash==='#progress')myProgress()
   if(!location.hash||location.hash==='#home')home()
  }
  if(linkCode)toast('Device connected. Your scores are up to date.')
 }catch(e){
   if(linkCode&&['code','empty'].includes(e.message)){
    syncNote('No backup found with that code. Check the first device and try again.')
   }else{
    syncNote('Backup unavailable. Your results are still on this device. Try Sync now when you’re online.')
   }
 }finally{
  syncBusy=false
  if(syncPending){syncPending=false;syncHistory()}
 }
}
function connectBox(show){
 let code=show?deviceCode():null
 if(show&&!code){toast('Finish your first practice set before connecting another device.');return}
 modal.innerHTML='<h2 id="dialogTitle">'+(show?'Your private code':'Connect this device')+'</h2><p>'+(show?'On the other device, open My progress, then Enter a code. Share this only with a parent or guardian.':'Enter the private code from the first device. The two score histories will be combined, keeping the most recent 60 results.')+'</p><div class="inputbox"><input aria-label="Private code" id="backupKey" spellcheck="false" autocomplete="off" autocapitalize="none" maxlength="50" '+(show?'readonly':'')+'></div><div class="actions">'+btn('Close','close','secondary')+btn(show?'Copy code':'Connect',show?'copykey':'linkkey')+'</div>'
 const input=$('#backupKey')
 if(code)input.value=code
 modal.showModal()
 input.focus()
}


function myProgress(){
 page('My progress','progress')
 const mocks=state.history.filter(s=>s.mode==='test'),mastered=original.filter(t=>best(t.id)===100).length
 root.innerHTML='<div class="reading narrow">'+subnav()+'<h1>My progress</h1><p>'+(memoryOnly?'Only available for this session.':'Completed scores and answers are encrypted before backup. Notes and unfinished work stay on this device.')+'</p>'+
 '<div class="stats"><div><b>'+done()+'/16</b>Practised</div><div><b>'+mastered+'/16</b>Full marks</div><div><b>'+(mocks.length?Math.max(...mocks.map(s=>s.pct))+'%':'N/A')+'</b>Best mock test</div></div>'+
 (state.practice||state.test?'<div class="actions resume">'+(state.practice?go('Resume practice','practice','primary','pencil'):'')+(state.test?go('Resume mock test','mock','secondary','test'):'')+'</div>':'')+
 (Object.values(state.sheets).length?'<h2>Open worksheets</h2><section class="panel history">'+Object.values(state.sheets).map(s=>'<a href="#sheet/'+s.topic+'">'+original[s.topic-1].title+'<b>'+listFor(s).filter(q=>filled(s,q)).length+' / 20</b></a>').join('')+'</section>':'')+
 cloudBox()+'<h2>Recent scores</h2><section class="panel history">'+(state.history.length?state.history.map(s=>'<a href="#result/'+s.finished+'"><span><b>'+nameOf(s)+'</b><small>'+new Date(s.finished).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'})+' · '+s.earned+'/'+s.total+' marks</small></span><strong>'+s.pct+'%</strong></a>').join(''):'<div class="empty">'+icon('trophy',42)+'<h3>No scores yet</h3><p>Finish a practice set or a mock test to see your results.</p>'+go('Explore lessons','home','primary','book')+'</div>')+'</section><p class="footnote">Your 60 most recent scores are kept here. Select a score to see the answers.</p></div>'
}
let currentPaper=null,readingPhoto=false,photoRows=null
const sheetButton=(id,cls='secondary')=>go('Worksheet','sheet/'+id,cls,'sheet')
function openPaper(topic,token=null){
 const scanning=token!==null
 if(!scanning&&!original[topic-1])return jump('home')
 let s
 if(scanning){
  const decoded=readSheet(token)
  if(!decoded){page('Check worksheet');root.innerHTML=subnav()+'<div class="panel"><h2>Could not open this worksheet</h2><p>Scan the QR code on the printed answer sheet again.</p></div>';return}
  topic=decoded.topic
  // A QR code opens a separate session. It can never load previous answers.
  s=decoded
 }else{
  if(!state.sheets[topic])state.sheets[topic]=newSheet(topic,state.history)
  s=state.sheets[topic]
  state.last=topic;save()
 }
 page(scanning?'Check worksheet':'Worksheet')
 currentPaper=s
 const title=original[topic-1].title,items=listFor(s)
 const action=btn('Check worksheet','handin','primary','check')
 const qr=btn('Check me out','qr','secondary','scan')
 const print=btn('Print','print','secondary','print')
 const refresh=btn('New worksheet','resheet','secondary','reload')
 root.innerHTML=`<div class="reading sheetView ${scanning?'scanView':''}">
  <div class="subnav"><a href="#learn/${topic}">${icon('book',17)} Back to lesson</a><span class="sheetID">Sheet ${paperID(s)}</span></div>
  <section class="sheetIntro">
  <div class="eyebrow">Question ${topic} &nbsp; · &nbsp; 20 exercises</div><h1>${esc(title)}</h1>
  ${scanning?`<p>Photograph the <b>answer sheet</b> with all four black squares in view. Check the handwriting reader’s suggestions before saving the score.</p>`:`<p>Answer all 20 here and check once, or print the questions and write your final answers on the last page. Use <b>Check me out</b> to mark it with your phone.</p>
  <div class="actions">${print}${qr}${refresh}</div>`}
  </section>
  <section class="photoPanel" ${scanning?'':'hidden'}>
   <div class="actions">
    <label class="btn primary">${icon('camera')}Take photo<input type="file" accept="image/*" capture="environment" data-photo></label>
    <label class="btn secondary">Choose photo<input type="file" accept="image/*" data-photo></label>
   </div>
   <small>${icon('lock',15)} Photos stay on this device. Only confirmed results are saved.</small>
   <p id="photoStatus" role="status"></p>
  </section>
  <div class="sheetStatus">
   <div><b id="sheetCount"></b><div id="sheetProgress"></div></div>
   ${action}
  </div>
  <section class="sheetQuestions">
  ${items.map((q,i)=>`
   ${[0,6,14].includes(i)?`<h2 class="sheetStage"><span>${stage(q)}</span><small>Exercises ${i+1} to ${i===0?6:i===6?14:20}</small></h2>`:''}
   <article class="panel sheetRow" id="row${i}">
    <span class="index">${i+1}</span>
    <div class="questionText">${stem(q,true)}</div>
    <div class="sheetEntry"><div class="captureRow"></div>${input(q,s)}</div>
   </article>`).join('')}
  </section>
  <div class="sheetBottom actions">${scanning?'':print+qr}${action}</div>
 </div><div class="paperPrint" aria-hidden="true">${printPages(s,title,items,stem,table)}</div>`
 updateSheet()
}
function updateSheet(){
 const s=currentPaper,qs=listFor(s)
 const n=qs.filter(q=>filled(s,q)).length
 $('#sheetCount').textContent=photoRows?'Estimated score '+(qs.reduce((v,q)=>v+score(s,q).marks,0)*5)+'%':n+' of 20 answered'
 $('#sheetProgress').innerHTML=progress(n,20)
 document.querySelectorAll('[data-do="handin"]').forEach(b=>{
  b.disabled=readingPhoto
  b.innerHTML=icon('check')+(photoRows?'Save score':'Check worksheet')
 })
}
function showQR(){
 const s=currentPaper,url=paperURL(s)
 modal.innerHTML=`<div class="scanBox"><h2 id="dialogTitle">Check me out</h2>
 <p>Scan with your phone camera, then photograph the final page marked <b>Answer sheet</b>.</p>
 ${qrSVG(url)}<b>Sheet ${paperID(s)}</b>
 <p>One character per box. Use dark ink. Check the readings before saving your score on the phone.</p>
 <div class="actions">${btn('Close','close','secondary')}<a class="btn primary" href="${esc(url)}">${icon('camera',18)}Use this device</a></div></div>`
 modal.showModal()
}
async function takePhoto(file){
 const s=currentPaper
 if(!file||readingPhoto||!s)return
 const prev=photoRows
 const status=$('#photoStatus')
 readingPhoto=true;status.textContent='Finding your answer grid and reading the handwriting…'
 document.querySelectorAll('[data-photo]').forEach(el=>el.disabled=true)
 updateSheet()
 try{
  const {readPhoto,showCrop}=await import('./vision.js?v=3')
  const qs=listFor(s),rows=await readPhoto(file,qs,paperID(s))
  if(currentPaper!==s||!status.isConnected)return
  if(!rows.some(r=>r.values.some(v=>v)))throw Error('This answer sheet looks blank. Use a dark pen and make sure the writing is in focus.')
  function apply(){
   if(currentPaper!==s)return
   photoRows=rows
   let flagged=0
   rows.forEach((r,i)=>{
    const row=$('#row'+i),q=qs[i]
    s.answers[q.key]=r.values.slice()
    row.querySelectorAll('input').forEach((el,j)=>{el.value=r.values[j]||''})
    row.querySelector('.captureRow').innerHTML=(r.unsure?'<small>Review this reading</small>':'')+'<canvas aria-label="Handwriting for exercise '+(i+1)+'"></canvas>'
    showCrop(row.querySelector('canvas'),r.crop)
    row.classList.toggle('flagged',r.unsure)
    if(r.unsure)flagged++
   })
   status.textContent='Read all 20 rows. Compare each answer with the photo and edit any mistakes. '+(flagged?flagged+' rows need a closer look.':'')
   if(flagged)status.innerHTML+=' '+btn('Review flagged rows','flagged','text compact')
   updateSheet()
  }
  if(prev||Object.values(s.answers).some(a=>a.some(v=>v))){
   status.textContent='Existing entries kept until you confirm the new photo.'
   confirmBox('Use this photo?','This replaces the entries on this screen. Your saved results are unchanged.','Use photo',apply)
  }
  else apply()
 }catch(e){
  status.textContent=e.message||'Could not read the image. Try another photo or enter answers below.'
 }finally{
  readingPhoto=false
  if(currentPaper===s&&status.isConnected){
   document.querySelectorAll('[data-photo]').forEach(el=>el.disabled=false)
   updateSheet()
  }
 }
}
function handInSheet(){
 const s=currentPaper
 if(!s||readingPhoto)return
 const blanks=listFor(s).filter(q=>!filled(s,q)).length
 const saveScore=()=>{
  if(currentPaper!==s)return
  const draft=state.sheets[s.topic]
  if(draft===s||(draft&&paperID(draft)===paperID(s)&&!Object.keys(draft.answers).length))delete state.sheets[s.topic]
  finish('practice',s)
 }
 if(!Object.values(s.answers).some(a=>a.some(v=>v?.trim()))){
   toast('Enter an answer or use a photo of your completed answer sheet.');return
 }
 if(blanks||photoRows)confirmBox(photoRows?'Save this score?':'Check the worksheet?',(photoRows?'Check that the readings match your handwriting. ':'')+(blanks?blanks+' exercises have missing answers. Blank boxes earn no marks.':'Your score and answers will appear in My progress.'),'Save score',saveScore)
 else saveScore()
}
function replaceSheet(s=currentPaper){
 const topic=s.topic
 const start=()=>{
  state.sheets[topic]=newSheet(topic,[state.sheets[topic],s,...state.history])
  save();jump('sheet/'+topic)
 }
 const prior=state.sheets[topic]
 if(prior&&Object.values(prior.answers).some(a=>a.some(v=>v?.trim())))confirmBox('Generate a new worksheet?','This replaces the unfinished answers for this topic. Saved results and printed QR codes still work.','New worksheet',start)
 else start()
}
document.addEventListener('change',e=>{
 if(!e.target.matches('[data-photo]'))return
 const file=e.target.files[0]
 e.target.value=''
 takePhoto(file)
})


function router(){
 let [dest,n,t]=location.hash.slice(1).split('/')
 if(expired())return
 switch(dest){
  case 'sheet':openPaper(+n);break
  case 'scan':openPaper(null,n||'');break
  case 'learn':lesson(+n,+t||0);break
  case 'practice':practise();break
  case 'test':case 'mock':mock();break
  case 'progress':myProgress();syncHistory();break
  case 'result':results(+n);break
  default:home()
 }
}
document.addEventListener('input',e=>{
 const el=e.target,k=el.dataset.q,w=el.dataset.work
 if(el.id==='only')$('.reading').classList.toggle('onlywrong',el.checked)
 if(!k&&!w)return
 const s=el.closest('.sheetView')?currentPaper:el.closest('.exam')?state.test:state.practice
 if(!s||s.checked)return
 if(k){s.answers[k]??=[];s.answers[k][+el.dataset.i]=el.value}
 if(w)s.work[w]=el.value
 if(s===currentPaper){
  const row=el.closest('.sheetRow')
  if(row&&photoRows){row.classList.remove('flagged');row.querySelector('.captureRow small')?.remove()}
  updateSheet()
  if(state.sheets[s.topic]!==s)return
 }
 save()
 if(k&&s.mode==='test')updateProgress(s)
})
document.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&e.target.matches('.problem-box input')&&!e.target.readOnly){
  const next=[...document.querySelectorAll('.problem-box input')].find(n=>!n.value.trim())
  if(next&&next!==e.target)next.focus()
  else checkPractice()
 }
})
document.addEventListener('click',e=>{
 const sw=e.target.closest('[data-switch]')
 if(sw){
  const active=sw.parentElement.classList.toggle('swapped')
  sw.setAttribute('aria-pressed',active)
  sw.querySelector('span').textContent=active?sw.dataset.reverse:sw.dataset.switch
  return
 }
 const symbol=e.target.closest('[data-symbol]')
 if(symbol){
  const input=symbol.closest('.inputrow').querySelector('input')
  input.setRangeText(symbol.dataset.symbol==='space'?' ':symbol.dataset.symbol,input.selectionStart,input.selectionEnd,'end')
  input.focus();input.dispatchEvent(new Event('input',{bubbles:true}));return
 }
 const control=e.target.closest('[data-do]')
 if(!control)return
 const [action,arg]=control.dataset.do.split(':'),num=Number(arg)
 if(action!=='close'&&expired())return
 const prior=state.history.find(h=>h.finished===num)
 switch(action){
 case 'print':window.print();break
 case 'qr':showQR();break
 case 'handin':handInSheet();break
 case 'resheet':replaceSheet();break
 case 'flagged':{
  const next=$('.sheetRow.flagged')
  if(next){
   next.scrollIntoView({behavior:'smooth',block:'center'})
   next.querySelector('input')?.focus({preventScroll:true})
  }
  else toast('All flagged rows have been edited.')
  break
 }
 case 'sync':syncHistory();break
 case 'reveal':connectBox(true);break
 case 'connect':connectBox(false);break
 case 'copykey':{
  const input=$('#backupKey');input.select()
  if(navigator.clipboard)navigator.clipboard.writeText(input.value).then(()=>control.textContent='Copied').catch(()=>control.textContent='Select & copy')
  break
 }
 case 'linkkey':{
  const code=$('#backupKey').value.trim()
  if(code.length!==43){$('#backupKey').setCustomValidity('Enter the full 43-character private code.');$('#backupKey').reportValidity();break}
  modal.close();syncHistory(code);break
 }
 case 'filter':
  filter=arg;document.querySelectorAll('.filters button').forEach(b=>b.setAttribute('aria-pressed',b===control));cards();break
 case 'example':
  history.replaceState(null,'','#learn/'+state.last+'/'+num)
  lesson(state.last,num);$('.example').scrollIntoView({block:'start'});break
 case 'start':requestPractice(num);break
 case 'check':checkPractice();break
 case 'stuck':checkPractice(true);break
 case 'next':
  if(!state.practice?.checked)return
  if(state.practice.at>=listFor(state.practice).length-1)finish('practice')
  else{state.practice.at++;state.practice.checked=false;save();practise()}
  break
 case 'refresh':{
  const s=state.practice
  confirmBox('Generate new questions?','Your unfinished answers will be replaced by a fresh set. Previous scores will stay saved.','New set',()=>newSession('practice',s.topic));break
 }
 case 'freshmock':
  confirmBox('Start a new mock test?', 'This will replace the open test and its answers. Saved scores will stay in My progress.', 'Start new test',()=>newSession('test',null,null,null,!!state.test.deadline));break
 case 'begin':newSession('test',null,null,null,$('#timed').checked);break
 case 'testpart':state.test.at=num;save();test();break
 case 'submit':submit();break
 case 'close':modal.close();break
 case 'confirm':modal.close();proceed?.();break
 case 'retry':case 'reset':{
  if(!prior)break
  if(action==='reset'&&prior.worksheet){replaceSheet(prior);break}
  const retry=action==='retry',mode=retry||prior.topic?'practice':'test'
  const start=()=>newSession(mode,prior.topic,retry?prior:null,retry?wrong(prior).map(q=>q.key):null,!retry&&!!prior.deadline,prior)
  if(state[mode])confirmBox('Replace the unfinished set?','Your completed scores will stay saved.','Replace and start',start)
  else start()
  break
 }
 }
})
modal.addEventListener('close',()=>{modal.innerHTML='';proceed=null})
window.addEventListener('online',()=>syncHistory())
window.addEventListener('hashchange',router)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)expired()})
setInterval(()=>{if(state.test?.deadline)expired()},1500)
router()
if(location.hash!=='#progress'&&(state.history.length||deviceCode()))syncHistory()
