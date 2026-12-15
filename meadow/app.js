import {parentLevels} from './levels.js?v=10'
import {guide,fairShare} from './explain.js?v=9'
import {stages,stageIndex,part,total,percentage,setFlag,markError,partLabel} from './paper.js?v=8'
import {sync,mergeResults,deviceCode} from './sync.js?v=10'
import {esc,math,fields} from './maths.js?v=8'
import {icon} from './art.js?v=4'
const semester=new URLSearchParams(location.search).get('exam')==='2'
const course=semester?await import('./semester.js?v=9'):await import('./drills.js?v=6')
const {createSet,materialize}=course
const {generate}=semester?course:await import('./content.js')
const {grade}=semester?course:await import('./maths.js?v=8')
const {drawing,visual,banner,workedArt}=semester?await import('./semesterArt.js?v=9'):await import('./art.js?v=4')
const {newSheet,similar,paperID,pageCode,lookupCode,printPages,newMock,printMock}=semester?await import('./semesterPaper.js?v=9'):await import('./paper.js?v=8')
const examName=semester?'Exam 2 · Semester A':'Exam 1 · Algebra & Fractions'
const pageCount=s=>semester?course.pagesFor(s).length:16
const mockPage=id=>semester?1+course.groups.findIndex(ids=>ids.includes(id)):id
document.documentElement.classList.toggle('semester',semester)
document.getElementById(semester?'examTwo':'examOne').setAttribute('aria-current','page')
const root=document.getElementById('app'), modal=document.getElementById('modal')
const $=s=>document.querySelector(s)
const original=generate()
const storeKey=semester?'meadow.semester.v1':'meadow.v1'
let state={history:[],practice:null,test:null,last:1},memoryOnly=false
try{state=JSON.parse(localStorage.getItem(storeKey))||state}catch{memoryOnly=true}
// Retire the optional email pairing and any unsent mail jobs on this device.
try{
 localStorage.removeItem('meadow.print.pair.v1')
 localStorage.removeItem('meadow.print.outbox.v1')
}catch{}
if(location.hash.startsWith('#family/'))history.replaceState(null,'','#answers')
state.sheets??={}
state.earlierSheets??={}
// Preserve a running or paused timer. Keep a direct route to an untimed earlier paper.
if(semester&&state.mockPaper&&course.isEarlierMock(state.mockPaper)&&!state.mockPaper.deadline&&state.mockPaper.remaining===undefined){
 state.earlierMockCode=paperID(state.mockPaper)
 state.mockPaper=null
 save()
}
// Keep any unfinished work from the older paper format on the device.
for(const [id,s] of Object.entries(state.sheets)){
 if(s.codeVersion===1)continue
 if(s.selfMark)state.earlierSheets[id]=s
 else if(Object.keys(s.answers||{}).length)(state.previousSheets??={})[id]=s
 delete state.sheets[id]
}
function save(){
 try{localStorage.setItem(storeKey,JSON.stringify(state))}
 catch{memoryOnly=true;toast('Progress is only available until you close this page.')}
}
const colours=['lilac','sky','apricot','azure','blue','pink','azure','apricot','lilac','pink','sky','apricot','azure','pink','blue','lilac']
const colour=id=>semester?['lilac','sky','apricot'][(id-1)%3]:colours[id-1]
let filter='All topics',tick,noticeTime,example=0
function toast(msg){$('#notice').textContent=msg;clearTimeout(noticeTime);noticeTime=setTimeout(()=>$('#notice').textContent='',3500)}
const mark=n=>n+' mark'+(n===1?'':'s')
const stage=q=>q.rank<4?'Warm Up':q.rank<8?'Core Skills':'Challenge'
const btn=(label,fn,cls='primary',ic='')=>'<button class="btn '+cls+'" data-do="'+fn+'">'+(ic?icon(ic):'')+label+'</button>'
const go=(text,hash,cls='primary',ic='')=>'<a class="btn '+cls+'" href="#'+hash+'">'+(ic?icon(ic):'')+text+'</a>'
const question=(q)=>q.part==='Booklet'?'Booklet · Exercise '+q.id:q.practice?'Exercise '+q.number:'Question '+q.id+(q.part?' ('+q.part+')':'')
const best=id=>Math.max(-1,...state.history.filter(h=>h.mode==='practice'&&h.topic===id&&!h.keys).map(h=>h.pct))
const done=()=>original.filter(t=>best(t.id)>=0).length
const progress=(n,d)=>'<div class="track"><div style="width:'+100*n/d+'%"></div></div>'
function page(name,active='home'){
 clearInterval(tick)
 currentPaper=null
 levels.close()
 if(modal.open)modal.close()
 document.title=(name?name+' | ':'')+examName+' | Maths Meadow'
 $('nav').innerHTML=[['home','Lessons','book'],['mock','Mock test','test'],['answers','Answers','sheet'],['progress','My progress','chart']].map(([h,t,i])=>'<a href="#'+h+'" '+(active===h?'aria-current="page"':'')+'>'+icon(i)+t+'</a>').join('')
 window.scrollTo(0,0)
}
const subnav=(right='')=>'<div class="subnav"><a href="#home">'+icon('grid',17)+' All lessons</a>'+right+'</div>'
// A parent assessment takes priority until Automatic is selected again.
const skillStages=['Start here','Building skills','Going strong','Excellent']
// A shared plan lives in the URL fragment until it is saved in this browser.
// It carries two bits per topic, with no names or marks and no server upload.
function openPlan(){
 const match=/^#(home|mock)\/plan-([a-f0-9]{8,16})$/i.exec(location.hash)
 if(!match||match[2].length!==Math.ceil(original.length/2))return
 state.plan=match[2]
 save()
 history.replaceState(null,'','#'+match[1].toLowerCase())
}
function automaticLevel(id){
 const score=best(id)
 const earned=score>=90?4:score>=70?3:score>0?2:1
 // The extra topic uses the two previously unused bits, so earlier plan links still work.
 const slot=semester?(id===26?25:25-id):original.length-id
 const start=1+((parseInt(state.plan?.at(-1-Math.floor(slot/2))||'0',16)>>>((slot%2)*2))&3)
 return Math.max(start,earned)
}
function skillLabel(level){
 const bars=[1,2,3,4].map(n=>'<span'+(n<=level?' class="filled"':'')+'></span>').join('')
 return '<span class="skill skill-'+level+'"><span class="skill-bars" aria-hidden="true">'+bars+'</span>'+skillStages[level-1]+'</span>'
}
const focusFilter='My focus'
const levels=parentLevels({semester,original,automaticLevel,skillLabel,skillStages,toast,
 refresh(id){
  if(!$('.cards'))return
  const keep=id||document.activeElement?.dataset?.parent
  cards()
  if(keep)($('[data-parent="'+keep+'"]')||$('.filters [aria-pressed=true]'))?.focus({preventScroll:true})
 }
})
function home(){
 page('')
 let next=original.find(t=>t.id>=state.last&&best(t.id)<0)||original.find(t=>best(t.id)<0)||original[0]
 root.innerHTML='<section class="hero"><div class="hero-bg">'+(semester?banner:'')+'</div><div class="hero-copy"><h1>'+(semester?'Semester A revision':'Let’s practise maths')+'</h1><p>'+(semester?'Statistics, graphs, number, algebra and fractions.':'10 practice exercises or a 12-question worksheet.')+'</p><div class="actions">'+(state.practice?go('Resume practice','practice','primary','pencil'):go(done()?'Keep learning':'Start learning','learn/'+next.id,'primary','book'))+go(state.mockPaper?'Resume mock test':'Take mock test','mock','light','test')+'</div></div></section>'+
 '<div class="section-title"><h2>Choose a topic</h2><div class="completion">'+progress(done(),original.length)+'<span>'+done()+' of '+original.length+' complete</span></div></div>'+
 '<div class="filters" role="group" aria-label="Filter topics">'+(semester?['All topics','Statistics','Number','Graphs','Algebra','Fractions',focusFilter]:['All topics','Algebra','Fractions','Percentages','Geometry','Word problems',focusFilter]).map(x=>
  '<button data-do="filter:'+x+'" aria-pressed="'+(x===filter)+'"'+(x===focusFilter?' class="focus-filter"':'')+'>'+(x===focusFilter?icon('star',17):'')+x+'</button>').join('')+'</div>'+
 '<div class="focus-note" role="status"></div><div class="cards"></div><footer>'+icon('lock',17)+' '+(memoryOnly?'Progress is available for this session.':'Scores are backed up privately. Unfinished work stays on this device.')+'</footer>'
 cards()
}
function matchesTopic(t,level){
 if(filter===focusFilter)return level<=2
 if(semester)return filter==='All topics'||t.category===filter
 return filter==='All topics'||t.category===filter||(filter==='Algebra'&&[7,16].includes(t.id))||(filter==='Fractions'&&[9,13,14,15].includes(t.id))||(filter==='Percentages'&&t.id===15)||(filter==='Word problems'&&[2,3,5,10].includes(t.id))
}
function cards(){
 const topics=original.map(t=>{
   const score=best(t.id)
   return {t,level:levels.get(t.id)||automaticLevel(t.id),practised:score>=0}
 }).filter(({t,level})=>matchesTopic(t,level))
 const focus=filter===focusFilter
 if(focus)topics.sort((a,b)=>a.level-b.level)
 $('.focus-note').textContent=!focus?'':topics.length?
  'Pick one topic to try today. These are the topics marked Start here or Building skills.':
  'Every topic is at Going strong or Excellent! Choose All topics to revisit a favourite.'
 $('.cards').innerHTML=topics.map(({t,level,practised})=>{
   const check=practised?'<span class="practised" role="img" aria-label="Practice complete" title="Practice complete">'+icon('check',15)+'</span>':''
   return '<div class="topicBox"><a class="card '+colour(t.id)+'" href="#learn/'+t.id+'"><div class="card-body"><div class="badge">'+(semester?'Exercise ':'Question ')+String(t.id).padStart(2,'0')+check+'</div><h3>'+t.title+'</h3>'+skillLabel(level)+'</div>'+drawing(t.id)+'</a>'+levels.button(t)+'</div>'
 }).join('')
}
function heading(t,sub=''){
 return '<div class="lessonhead '+colour(t.id)+'"><div><span class="eyebrow">Question '+t.id+' &nbsp;·&nbsp; '+t.category+'</span><h1>'+t.title+'</h1>'+(sub?'<p>'+sub+'</p>':'')+'</div>'+drawing(t.id)+'</div>'
}
const withUnits=text=>String(text).replace(/\b1 miles\b/g,'1 mile')
function working(q,showArt=true){
 return (semester&&showArt?workedArt(q):'')+'<ol class="steps">'+q.steps.map(([why,line])=>'<li><div>'+esc(why)+'<div class="calc">'+math(withUnits(line))+'</div></div></li>').join('')+'</ol>'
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
 heading(t,'')+guide(t.id,semester)+
 '<section class="panel example"><div class="between"><h2>Worked example'+(t.items.length>1?'s':'')+'</h2><span class="muted">'+(index+1)+' of '+t.items.length+'</span></div>'+
 (t.items.length>1?'<div class="partnav" aria-label="Examples">'+t.items.map((v,i)=>'<button aria-pressed="'+(i===index)+'" data-do="example:'+i+'">'+v.part+'</button>').join('')+'</div>':'')+
 '<div class="exgrid"><div><div class="eyebrow">'+question(q)+'</div>'+stem(q,semester)+(q.cells?table(q):'')+visual(q)+'</div><div><h3>How to solve it</h3>'+working(q,false)+
 '<div class="answer">'+icon('check')+'<span>'+formatAnswer(q)+'</span></div>'+fairShare(q)+'</div></div>'+
 (t.items.length>1?'<div class="controls">'+(index?btn('Previous example','example:'+(index-1),'text'):'<span></span>')+(index+1<t.items.length?btn('Next example','example:'+(index+1),'secondary') :'<span></span>')+'</div>':'')+'</section>'+
 '<div class="endrow"><p>10 practice exercises or a printable set of 12</p><div class="actions">'+sheetButton(id)+btn(state.practice?.topic===id&&!state.practice.keys&&state.practice.draws?'Resume practice':'Start practice','start:'+id,'primary','pencil')+'</div></div></div>'
}
function formatAnswer(q){return (q.prefix?q.prefix+' = ':'')+(q.unit==='€'?'€':'')+math(withUnits(q.answer+(q.unit&&q.unit!=='€'?' '+q.unit:'')))}
const mockDuration=70*60*1000
const mockAddress=s=>'answers/'+paperID(s).replaceAll(' ','')
function mock(){
 page('Mock test','mock')
 const paper=state.mockPaper??=newMock(state.history)
 const topics=dataFor(paper),mockPages=pageCount(paper)
 save()
 root.innerHTML=`<div class="reading mockView">
  ${subnav('<span class="sheetID">Test '+paperID(paper)+'</span>')}
  <section class="sheetIntro">
   <div class="eyebrow">${mockPages} pages &nbsp; · &nbsp; ${semester?topics.length+" exercises":"69 parts"} &nbsp; · &nbsp; 100 marks</div>
   <h1>${semester?"Semester A mock test":"Mock test"}</h1>
   <p>Print the test and show your working on paper. Start the timer when you’re ready, or take your time.</p>
   <div class="actions">${btn('Print mock test','print','primary','print')}${btn('New test','newmock','secondary','reload')}</div>
   <div class="codeHint">${icon('sheet',17)}<span>Parents can use the code on each page to <a href="#answers">check answers and record the score</a>.</span></div>
  </section>
  ${semester&&mockPages===14?'<p class="codeHint">This test has 14 pages. Choose New test for all 15 pages, including Exercise 26.</p>':''}
  ${semester&&state.earlierMockCode?'<p class="codeHint"><a href="#answers/'+state.earlierMockCode.replaceAll(' ','')+'">Check an earlier 14-page test · '+esc(state.earlierMockCode)+'</a></p>':''}
  <section class="paperClock" aria-label="Mock test timer"></section>
  ${state.test?'<p class="codeHint"><a href="#test">Resume your earlier on-screen test</a></p>':''}
  ${topics.map(t=>`<section class="sheetGroup">
   <h2><span>Question ${t.id}</span><small>${mark(t.marks)}</small></h2>
   <div class="taskList">${t.items.map(q=>`<article class="sheetRow">
    <span class="partLetter">${partLabel(q)||t.id}</span>
    <div class="taskBody">${stem(q,semester||[7,16].includes(q.id))}${q.cells?table(q):''}</div>
    <small>(${q.points})</small>
   </article>`).join('')}</div>
  </section>`).join('')}
  <div class="sheetBottom">${btn('Print mock test','print','primary','print')}</div>
 </div>${printMock(paper,topics)}`
 renderClock()
}
function replaceMock(){
 const start=()=>{
  state.mockPaper=newMock([state.mockPaper,...state.history])
  save();jump('mock')
 }
 if(state.mockPaper)confirmBox('Generate a new test?','This resets the timer. Your printed code will still open the answers to this paper.','New test',start)
 else start()
}
function clockLeft(p){
 return p.deadline?Math.max(0,p.deadline-Date.now()):p.remaining??mockDuration
}
function renderClock(){
 clearInterval(tick)
 const p=state.mockPaper,box=$('.paperClock')
 if(!p||!box)return
 const left=clockLeft(p)
 if(!left&&p.deadline){p.deadline=0;p.remaining=0;save()}
 const running=!!p.deadline, fresh=p.remaining===undefined&&!running
 const label=!left?'Time’s up':running?'Time left':fresh?'70-minute timer':'Paused'
 const toggle=running?btn('Pause','pausetimer','secondary compact'):left?btn(fresh?'Start timer':'Resume','starttimer','primary compact','clock'):''
 box.classList.toggle('running',running||!left)
 box.innerHTML=`<div class="clockReadout"><strong role="timer" id="paperTime"></strong><span role="status">${label}</span></div>
  <div class="actions">${toggle}${fresh?'':btn('Reset','resettimer','text compact','reload')}</div>`
 const update=()=>{
  const seconds=Math.ceil(clockLeft(p)/1000)
  if(!seconds&&p.deadline)return renderClock()
  $('#paperTime').textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')
 }
 update()
 if(p.deadline)tick=setInterval(update,500)
}
function changeClock(action){
 const p=state.mockPaper
 if(!p||!$('.paperClock'))return
 if(action==='resettimer'){
  confirmBox('Reset the timer?','The timer will return to 70 minutes. Your test and its code will stay the same.','Reset timer',()=>{
   p.deadline=0;delete p.remaining;save();renderClock()
  })
  return
 }
 const left=clockLeft(p)
 if(action==='starttimer'&&!p.deadline&&left)p.deadline=Date.now()+left
 if(action==='pausetimer'&&p.deadline){p.remaining=left;p.deadline=0}
 save();renderClock()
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
 if(semester&&f.name==='Fraction')placeholder='e.g. 3/5'
 if(semester&&f.kind==='day')placeholder='e.g. Mon'
 if(semester&&f.kind==='letter')placeholder='Letter'
 return '<div class="inputbox">'+(q.prefix?'<b>'+q.prefix+' =</b>':'')+(f.unit==='€'?'<b>€</b>':'')+
 '<input type="text" inputmode="'+(f.kind==='decimal'||f.unit==='%'||(!semester&&[3,10,15,16,7].includes(q.id)&&!q.kind)?'decimal':'text')+'" autocomplete="off" spellcheck="false" autocapitalize="none" aria-label="'+aria+'" data-q="'+q.key+'" data-i="'+i+'" placeholder="'+placeholder+'" value="'+esc(values[i])+'" maxlength="80" '+(locked?'readonly':'')+'>'+
 (f.unit&&f.unit!=='€'?'<b>'+f.unit+'</b>':'')+'</div>'
 }
 let field
 if(q.cells){let j=0;field='<div class="cells">'+q.cells.map((f,i)=>'<div><small>'+f.name+'</small>'+(i===q.given?'<b>'+math(f.answer)+(f.unit||'')+'</b>':textbox(f,j++))+'</div>').join('')+'</div>'}
 else if(semester&&q.fields)field='<div class="termInputs">'+q.fields.map((f,i)=>'<label>'+esc(f.name)+textbox(f,i)+'</label>').join('')+'</div>'
 else field=textbox(q,0)
 const keys=['algebra','simplify'].includes(q.kind)?['+','−','×','²',...(semester?['³','⁴','^']:[]),'/','(',')']:['fraction','mixed','improper'].includes(q.kind)?['/','space']:semester&&q.id===20&&q.given!==0?['/']:q.id===4&&!semester?['−']:[]
 return '<div class="inputrow">'+field+(!locked&&keys.length?'<div class="keys">'+keys.map(k=>'<button type="button" tabindex="-1" data-symbol="'+k+'">'+k+'</button>').join('')+'</div>':'')+'</div>'
}
const showWork=(q,s,disabled)=>'<details class="scratch" '+(disabled&&s.work[q.key]?'open':'')+'><summary>My working <span>(optional)</span></summary><textarea aria-label="Working for '+question(q)+'" '+(disabled?'readonly':'')+' data-work="'+q.key+'" rows="3" maxlength="1000" placeholder="Write the steps you would show on paper.">'+esc(s.work[q.key])+'</textarea></details>'
function feedback(q,s){
 const g=score(s,q)
 const messages=g.checks.map((x,i)=>x.ok?'':'<p>'+(q.fields?'<b>'+q.fields[i].name+'</b> · ':'')+esc(x.why)+'</p>').join('')
 return '<div role="status" class="feedback '+(g.ok?'good':'fix')+'"><h3>'+icon(g.ok?'check':'bulb')+(g.ok?'Correct!':'Let’s work it out')+'</h3>'+messages+'<div class="solution"><strong>Answer</strong> '+formatAnswer(q)+'</div></div>'+
 '<details class="walkthrough" '+(!g.ok||semester&&q.plot?'open':'')+'><summary>Step-by-step solution</summary>'+(!semester&&q.diagram&&!['rect','tri','box','triangle'].includes(q.diagram[0])?visual(q):'')+working(q)+'</details>'
}
function practise(){
 const s=state.practice
 if(!s)return jump('home')
 const data=dataFor(s),items=listFor(s,data),q=items[s.at],t=data[q.id-1]
 page('Practice')
 root.innerHTML='<div class="reading narrow">'+subnav((s.topic?'<div class="actions">'+sheetButton(s.topic,'secondary compact')+btn('New set','refresh','secondary compact','reload')+'</div>':go('My progress','progress','text','chart')))+
 '<div class="practice-title"><span class="eyebrow">'+(s.keys?(s.worksheet?'Focused practice':'Retry mistakes'):'Question '+q.id+' · Topic practice')+'</span><h1>'+t.title+'</h1></div>'+
 '<div class="practice-progress">'+progress(s.at+(s.checked?1:0),items.length)+'<strong>'+(s.at+1)+' of '+items.length+'</strong></div>'+
 '<section class="panel problem-box"><div class="between"><span class="badge '+colour(q.id)+'">'+question(q)+'</span><small>'+(q.rank?stage(q)+' · ':'')+mark(q.points)+'</small></div>'+
 stem(q,true)+input(q,s,s.checked)+showWork(q,s,s.checked)+(s.checked?feedback(q,s):'')+
 '<div class="controls">'+(s.checked?go('Review lesson','learn/'+q.id+'/'+(q.example??q.key.split(':')[1]),'text','book')+btn(s.at===items.length-1?'See score':'Next exercise','next'):btn('I’m stuck','stuck','text','bulb')+btn('Check answer','check','primary','check'))+'</div></section>'+
 '<p class="footnote">'+(semester&&q.plot?'Your score checks the answers you type. Compare your drawing with the completed graph in the solution.':'Write out your steps. Only the final answer counts towards your practice score.')+'</p></div>'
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
 if(location.hash==='#test'&&state.test?.deadline&&Date.now()>=state.test.deadline){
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
 s.earned=s.selfMark?s.selfMark.correct:items.reduce((a,q)=>a+score(s,q).marks,0)
 s.total=items.reduce((a,q)=>a+q.points,0)
 s.pct=Math.round(1000*s.earned/s.total)/10
 s.finished=Date.now()
 if(state[mode]===s)state[mode]=null
 saveResult(s)
}
function saveResult(s){
 state.history.unshift(s);state.history=state.history.slice(0,60)
 save();jump('result/'+s.finished);syncHistory()
}

const nameOf=s=>s.paperMock?'Paper mock test · '+paperID(s):s.keys?(s.worksheet?'Focused practice · '+original[s.topic-1].title:'Mistake review'):s.worksheet?'Worksheet '+paperID(s)+' · '+original[s.topic-1].title:s.topic?'Q'+s.topic+' · '+original[s.topic-1].title:'Mock test · '+(s.seed?'Fresh questions':'Original numbers')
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
 if(s.paperMock)return mockResult(s)
 if(s.selfMark)return sheetResults(s)
 const items=listFor(s),miss=wrong(s),ids=[...new Set(items.map(q=>q.id))]
 let first=miss[0]?.id,after=s.topic<original.length?s.topic+1:1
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
 return '<section class="cloudbox"><div class="between"><h3>'+icon('lock')+' Private backup · Exam '+(semester?'2':'1')+'</h3>'+btn('Sync now','sync','text','reload')+'</div><p aria-live="polite" data-sync-state>'+esc(syncStatus)+'</p><details><summary>Connect another device</summary><p>Use the same private code on both devices to combine scores and topic levels for this exam. Anyone with the code can view your scores and answers. Keep it private.</p><div class="actions">'+btn('Show my code','reveal','secondary compact')+btn('Enter a code','connect','secondary compact')+'</div></details></section>'
}
async function syncHistory(linkCode=null){
 if(memoryOnly)return
 if(syncBusy){if(linkCode)toast('Wait for the current backup to finish.');else syncPending=true;return}
 syncBusy=true
 syncNote('Checking scores and topic levels…')
 try{
  const rows=await sync(state.history.slice(),linkCode)
  if(!rows){syncNote('Finish a set to back up your scores.');return}
  const next=mergeResults(state.history,rows)
  const changed=next.map(r=>r.finished).join()!==state.history.map(r=>r.finished).join()
  state.history=next
  if(changed||linkCode)save()
  const current=await levels.store.sync()
  syncNote(current?'Scores and topic levels synced with encrypted backup.':'Scores synced. Topic levels will sync when the connection is back.')
  if(changed||linkCode){
   if(location.hash==='#progress')myProgress()
   if($('.cards')){
    if($('.parentDialog[open]')){
     cards()
     $('.completion').innerHTML=progress(done(),original.length)+'<span>'+done()+' of '+original.length+' complete</span>'
    }else home()
   }
  }
  if(linkCode)toast(current?'Device connected. Scores and levels are up to date.':'Device connected. Topic levels will sync later.')
 }catch(e){
   if(linkCode&&['code','empty'].includes(e.message)){
    syncNote('No backup found with that code. Check the first device and try again.')
   }else{
    syncNote('Backup unavailable. Scores and levels stay on this device. Try Sync now when you’re online.')
   }
 }finally{
  syncBusy=false
  if(syncPending){syncPending=false;syncHistory()}
 }
}
function connectBox(show){
 let code=show?deviceCode():null
 if(show&&!code){toast('Finish your first practice set before connecting another device.');return}
 modal.innerHTML='<h2 id="dialogTitle">'+(show?'Your private code':'Connect this device')+'</h2><p>'+(show?'On the other device, open My progress, then Enter a code. Share this only with a parent or guardian.':'Enter the private code from the first device. The two score histories will be combined, keeping the most recent 60 results and the latest parent choice for each topic.')+'</p><div class="inputbox"><input aria-label="Private code" id="backupKey" spellcheck="false" autocomplete="off" autocapitalize="none" maxlength="50" '+(show?'readonly':'')+'></div><div class="actions">'+btn('Close','close','secondary')+btn(show?'Copy code':'Connect',show?'copykey':'linkkey')+'</div>'
 const input=$('#backupKey')
 if(code)input.value=code
 modal.showModal()
 input.focus()
}


function myProgress(){
 page('My progress','progress')
 const mocks=state.history.filter(s=>s.mode==='test'),mastered=original.filter(t=>best(t.id)===100).length
 root.innerHTML='<div class="reading narrow">'+subnav()+'<h1>My progress</h1><p>'+(memoryOnly?'Only available for this session.':'Scores, answers and parent levels are encrypted before backup. Notes and unfinished work stay on this device.')+'</p>'+
 '<div class="stats"><div><b>'+done()+'/'+original.length+'</b>Practised</div><div><b>'+mastered+'/'+original.length+'</b>Full marks</div><div><b>'+(mocks.length?Math.max(...mocks.map(s=>s.pct))+'%':'N/A')+'</b>Best mock test</div></div>'+
 (state.practice||state.test||state.mockPaper?'<div class="actions resume">'+(state.practice?go('Resume practice','practice','primary','pencil'):'')+(state.mockPaper?go('Resume mock test','mock','secondary','test'):'')+(state.test?go('Resume earlier on-screen test','test','secondary','test'):'')+'</div>':'')+
 (Object.values(state.sheets).length?'<h2>Open worksheets</h2><section class="panel history">'+Object.values(state.sheets).map(s=>'<a href="#sheet/'+s.topic+'">'+original[s.topic-1].title+'<b>Sheet '+paperID(s)+'</b></a>').join('')+'</section>':'')+
 (Object.values(state.earlierSheets).length?'<h2>Earlier worksheets</h2><section class="panel history">'+Object.values(state.earlierSheets).map(s=>'<a href="#previous/'+s.topic+'">'+original[s.topic-1].title+'<b>Sheet '+paperID(s)+'</b></a>').join('')+'</section>':'')+
 cloudBox()+'<h2>Recent scores</h2><section class="panel history">'+(state.history.length?state.history.map(s=>'<a href="#result/'+s.finished+'"><span><b>'+nameOf(s)+'</b><small>'+new Date(s.finished).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'})+' · '+s.earned+'/'+s.total+' marks'+(s.selfMark?' · Self-marked'+(flags(s.selfMark).size?' · '+flags(s.selfMark).size+' to practise':''):'')+'</small></span><strong>'+s.pct+'%</strong></a>').join(''):'<div class="empty">'+icon('trophy',42)+'<h3>No scores yet</h3><p>Finish a practice set or a mock test to see your results.</p>'+go('Explore lessons','home','primary','book')+'</div>')+'</section><p class="footnote">Your 60 most recent scores are kept here. Select a score to see the answers.</p></div>'
}
let currentPaper=null
const sheetButton=(id,cls='secondary')=>go('Worksheet','sheet/'+id,cls,'sheet')
const flagLabel=(kind,n,m)=>`<label class="${kind}"><input type="checkbox" data-flag="${kind}" value="${n}" ${m[kind].includes(n)?'checked':''}>${kind==='wrong'?'Incorrect':'Tricky'}</label>`
const keyLine=q=>`<div class="keyLine"><b>Answer</b><strong>${formatAnswer(q)}</strong></div>`
const flags=m=>new Set([...m.wrong,...m.hard])
function paperRow(q,m){
 const n=q.number
 return `<article class="sheetRow">
  <span class="partLetter">${part(n)}</span>
  <div class="taskBody">${stem(q,true)}${q.cells?table(q):''}</div>
  <section class="keyEntry" aria-label="Answer to exercise ${n}">
   ${keyLine(q)}
   <div class="flags" role="group" aria-label="Mark exercise ${n}">${flagLabel('wrong',n,m)}${flagLabel('hard',n,m)}</div>
   <details class="solutionSteps"><summary>How to solve it</summary>${working(q)}</details>
  </section>
 </article>`
}
function openPaper(topic,previous=false){
 if(!original[topic-1])return jump('home')
 const s=previous?state.earlierSheets[topic]:(state.sheets[topic]??=newSheet(topic,[state.earlierSheets[topic],...state.history]))
 if(!s)return jump('progress')
 state.last=topic;save()
 page('Worksheet')
 currentPaper=s
 const items=listFor(s),m=s.selfMark
 const show=btn('Show answers','showkey','primary','check')
 const print=btn('Print worksheet','print','secondary','print')
 const refresh=btn('New worksheet','resheet','secondary','reload')
 root.innerHTML=`<div class="reading sheetView">
  <div class="subnav"><a href="#learn/${topic}">${icon('book',17)} Back to lesson</a><span class="sheetID">Sheet ${paperID(s)}</span></div>
  <section class="sheetIntro">
   <div class="eyebrow">Question ${topic} &nbsp; · &nbsp; 12 exercises &nbsp; · &nbsp; 3 pages</div>
   <h1>${esc(original[topic-1].title)}</h1>
   <p>Work on paper. When you finish, show the answers and give yourself one mark for each correct exercise.${topic===(semester?20:9)?' Both missing values in a table row must be right for the mark.':semester&&[7,8,9,10].includes(topic)?' Check your drawing against the completed graph under How to solve it.':''}</p>
   <div class="actions">${print}${show}${refresh}</div>
   <div class="codeHint">${icon('sheet',17)}<span>${previous?'This earlier sheet can be checked on this device.':'Each printed page has its own code.'} <a href="#answers">Find answers by code</a></span></div>
  </section>
  <div class="keyBar">
   <span><b>Answer key</b><small>Mark any mistakes or tricky questions.</small></span>
   ${btn('Hide answers','hidekey','text compact') }
   ${btn('Record score','record','primary compact','chart')}
  </div>
  ${stages.map((name,i)=>`<section class="sheetGroup">
   <h2><span>${name}</span><small>Page ${i+1} &nbsp; · &nbsp; 4 marks</small></h2>
   <div class="taskList">${items.slice(i*4,i*4+4).map(q=>paperRow(q,m)).join('')}</div>
  </section>`).join('')}
  <div class="sheetBottom">${show}</div>
  <section class="panel tally" aria-labelledby="recordTitle">
   <h2 id="recordTitle">Record your score</h2>
   <p>Enter either total. The other fills in automatically. Marking an exercise as tricky won’t lower your score.</p>
   <div class="totalFields">
    <label>Correct<input id="correct" type="number" inputmode="numeric" min="0" max="12" step="1" placeholder="0–12"></label>
    <label>Incorrect<input id="incorrect" type="number" inputmode="numeric" min="0" max="12" step="1" placeholder="0–12"></label>
    <div>Score<output id="prediction" for="correct incorrect" aria-live="polite"></output></div>
   </div>
   <div id="markError" role="alert"></div>
   <div class="tallyActions"><span id="selected"></span>${btn('Save score','savesheet','primary','check')}</div>
  </section>
 </div>${printPages(s,items)}`
 setKey(!!s.revealed)
 updateTally()
}
function setKey(shown,scroll=false){
 const s=currentPaper
 s.revealed=shown
 $('.sheetView').classList.toggle('keyOpen',shown)
 if(!shown)document.querySelectorAll('.solutionSteps[open]').forEach(el=>el.open=false)
 if(scroll){
  save()
  if(shown)$('.keyBar').scrollIntoView({block:'start'})
  else $('.sheetIntro').scrollIntoView({block:'start'})
 }
}
function updateTally(edit=null){
 const m=currentPaper.selfMark
 const error=markError(m)
 if(edit?.id!=='correct')$('#correct').value=m.correct??''
 if(edit?.id!=='incorrect')$('#incorrect').value=m.correct===null?'':total-m.correct
 $('#prediction').value=error?'...':percentage(m.correct)+'%'
 $('#markError').textContent=m.correct===null&&!edit?.value?'':error
 const count=flags(m).size
 $('#selected').textContent=count?count+' selected for extra practice':'Select any tricky exercises above for extra practice.'
}
function editTally(el){
 const m=currentPaper.selfMark
 const n=el.valueAsNumber
 m.manual=!!el.value
 m.correct=el.validity.valid&&Number.isInteger(n)?(el.id==='correct'?n:total-n):null
 save();updateTally(el)
}
function saveSheet(){
 const s=currentPaper
 const drafts=s?.codeVersion===1?state.sheets:state.earlierSheets
 if(!s?.revealed||drafts[s.topic]!==s)return
 const error=markError(s.selfMark)
 if(error){
  $('#markError').textContent=error
  $('#correct').focus()
  return
 }
 delete s.selfMark.manual
 delete s.revealed
 delete drafts[s.topic]
 finish('practice',s)
}
function sheetResults(s){
 const m=s.selfMark,items=listFor(s),count=flags(m).size
 const rows=items.map(q=>{
  const n=q.number,wrong=m.wrong.includes(n),hard=m.hard.includes(n)
  const tag=[wrong?'Incorrect':'',hard?'Tricky':''].filter(Boolean).join(' · ')
  return `<details class="review ${wrong?'incorrect':hard?'difficult':''}" ${tag?'open':''}>
   <summary><span>Page ${stageIndex(n)+1} &nbsp; ${part(n)} &nbsp; ${stages[stageIndex(n)]}</span><span>${tag||'Solution'}</span></summary>
   <div class="detail">${stem(q,true)}${q.cells?table(q):''}${keyLine(q)}${working(q)}${go('Review example','learn/'+q.id+'/'+q.example,'text','book')}</div>
  </details>`
 }).join('')
 root.innerHTML=`<div class="reading narrow sheetResults">${subnav(go('My progress','progress','text','chart'))}
  <section class="panel scorebox">
   <div class="ring" style="--percent:${s.pct}%"><b>${s.pct}%</b></div>
   <div><div class="eyebrow">${nameOf(s)}</div><h1>${m.correct===total?'Full marks!':'Your worksheet score'}</h1>
   <p><b>${m.correct} of 12 correct</b> · ${total-m.correct} incorrect</p>
   <p>${count?'Practise the '+count+' marked '+(count===1?'exercise':'exercises')+' with new numbers.':'Open any solution below to review the steps.'}</p></div>
   <div class="actions">${count?btn('Practise similar ('+count+')','similar:'+s.finished,'primary','pencil'):''}${btn('New worksheet','reset:'+s.finished,count?'secondary':'primary','reload')}</div>
  </section>
  <p class="syncnote" aria-live="polite" data-sync-state>${esc(memoryOnly?'Results are available for this session.':syncStatus)}</p>
  <h2 class="reviewtitle">Answer review</h2><section class="panel revgroup">${rows}</section></div>${printPages(s,items)}`
}
function targeted(s){
 const selected=flags(s.selfMark)
 const keys=listFor(s).filter(q=>selected.has(q.number)).map(q=>q.key)
 if(!keys.length)return
 const start=()=>newSession('practice',s.topic,similar(s,state.history),keys)
 if(state.practice)confirmBox('Start focused practice?','This will replace the unfinished practice. All saved results will stay in My progress.','Start practice',start)
 else start()
}
function replaceSheet(s=currentPaper){
 const topic=s.topic,prior=state.sheets[topic]
 const start=()=>{
  state.sheets[topic]=newSheet(topic,[...new Set([prior,s,...state.history])])
  save();jump('sheet/'+topic)
 }
 if(prior)confirmBox('Generate a new worksheet?','This replaces your unfinished work on sheet '+paperID(prior)+'. You can still look up the printed answers by code. Saved scores stay in My progress.','New worksheet',start)
 else start()
}
document.addEventListener('change',e=>{
 const el=e.target
 if(!currentPaper||!el.dataset.flag)return
 setFlag(currentPaper.selfMark,el.dataset.flag,Number(el.value),el.checked)
 save();updateTally()
})

function answerRow(q,mock=false){
 const label=mock?partLabel(q)||q.id:part(q.number)
 return `<details class="lookupRow">
    <summary><span class="partLetter">${label}</span><strong>${formatAnswer(q)}${mock?'<small>'+mark(q.points)+'</small>':''}</strong><span aria-hidden="true" class="unfold"></span></summary>
    <div class="lookupDetails">${stem(q,true)}${q.cells?table(q):''}<h3>How to solve it</h3>${working(q)}</div>
   </details>`
}
function mockKey(box,sheet,chosen,address){
 const topics=dataFor(sheet),mockPages=pageCount(sheet)
 const saved=state.history.find(s=>s.paperMock===1&&s.seed===sheet.seed)
 const jumpList=Array.from({length:mockPages+1},(_,i)=>i).map(n=>`<option value="${n}" ${n===chosen?'selected':''}>${n?'Page '+n:'All pages'}</option>`).join('')
 box.innerHTML=`<section class="mockKey">
   <div class="lookupHeader">
    <div><div class="eyebrow">Mock test &nbsp; · &nbsp; ${paperID(sheet)}</div>
     <h2 tabindex="-1" id="answerHeading">${chosen?'Page '+chosen+' of '+mockPages:'All '+topics.length+' questions'}</h2></div>
    <div class="actions">
     <select id="mockPage" aria-label="Select answers">${jumpList}</select>
     ${saved?go('Saved score','result/'+saved.finished,'secondary compact','chart'):btn('Record score','recordmock','secondary compact','chart')}
    </div>
   </div>
   <p class="answerHint">Select an answer to see the question and solution. The marks beside each answer include working.</p>
   ${topics.filter(t=>!chosen||chosen===mockPage(t.id)).map(t=>`<section class="answerGroup">
    <h3>Q${t.id} · ${esc(t.title)}<small>${mark(t.marks)} &nbsp; · &nbsp; ${pageCode(sheet,mockPage(t.id))}</small></h3>
    <div class="taskList">${t.items.map(q=>answerRow(q,true)).join('')}</div>
   </section>`).join('')}
   ${chosen?`<div class="mockNav">
     <a class="btn secondary compact" href="${address(chosen>1?chosen-1:0)}">${chosen>1?'Previous page':'All pages'}</a>
     <a class="btn primary compact" href="${address(chosen<mockPages?chosen+1:0)}">${chosen<mockPages?'Next page':'All pages'}</a>
   </div>`:''}
   ${saved?'':`<form id="mockMark" class="panel">
    <h3>Record the full test score</h3>
    <p>After checking all ${mockPages} pages, enter the total marks. Half marks are welcome.</p>
    <div class="actions"><label><input id="mockTotal" aria-label="Total marks out of 100" type="number" inputmode="decimal" min="0" max="100" step="0.5" required> / 100</label>
    <button class="btn primary compact" type="submit">${icon('check',18)}Save score</button></div>
   </form>`}
   <div class="lookupEnd">${btn('Check another code','anotherCode','secondary','reload')}</div>
  </section>`
 $('#mockPage').onchange=e=>jump(address(Number(e.target.value)).slice(1))
 if(!saved)$('#mockMark').onsubmit=e=>{
  e.preventDefault()
  const earned=$('#mockTotal').valueAsNumber
  if(!Number.isInteger(earned*2)||earned<0||earned>100)return
  const prior=state.history.find(s=>s.paperMock===1&&s.seed===sheet.seed)
  if(prior)return jump('result/'+prior.finished)
  const result={...sheet,earned,total:100,pct:earned,finished:Date.now()}
  if(state.mockPaper?.seed===sheet.seed)state.mockPaper=null
  saveResult(result)
 }
}
function mockResult(s){
 root.innerHTML=`<div class="reading narrow">${subnav(go('My progress','progress','text','chart'))}
  <section class="panel scorebox">
   <div class="ring" style="--percent:${s.pct}%"><b>${s.pct}%</b></div>
   <div><div class="eyebrow">Paper mock test · ${paperID(s)}</div>
   <h1>${s.earned===100?'Full marks!':'Test complete'}</h1>
   <p>You earned <b>${s.earned} out of 100 marks</b>. Open any answer to review the steps.</p></div>
   <div class="actions">${go('Review answers',mockAddress(s),'primary','book')}${btn('New mock test','newmock','secondary','reload')}</div>
  </section>
  <p class="syncnote" aria-live="polite" data-sync-state>${esc(memoryOnly?'Results are available for this session.':syncStatus)}</p></div>`
}
function answerLookup(code=''){
 page('Answers','answers')
 root.innerHTML=`<div class="reading answerLookup">
  ${subnav()}
  <section class="sheetIntro">
   <div class="eyebrow">${icon('sheet',18)} Worksheets &amp; mock tests</div>
   <h1>Find answers</h1>
   <p>Find the page code at the bottom left of the printed page.</p>
   <form id="lookupForm" novalidate>
    <div><label for="pageCode">Page code</label>
    <input id="pageCode" type="text" inputmode="numeric" enterkeyhint="go" autocomplete="off" spellcheck="false" maxlength="24" placeholder="${semester?'0XXX XXXX-01':'XXXX XXXX-1'}" aria-describedby="codeHint codeError"></div>
    <button class="btn primary" type="submit">${icon('check')}Show answers</button>
   </form>
   <p id="codeError" role="alert"></p>
   <p id="codeHint">Enter the full code for one page or the first 8 digits for the whole paper. Codes from either exam work here.</p>
  </section>
  <div id="foundAnswers"></div>
 </div>`
 const input=$('#pageCode'),box=$('#foundAnswers'),error=$('#codeError')
 input.value=code
 const show=()=>{
  const compact=input.value.toUpperCase().replace(/[\s\u200e\u200f]/g,'').replace(/[‐‑–−]/g,'-')
  if(/^\d{4}-?\d{4}(-?\d{1,2})?$/.test(compact)&&compact.startsWith('0')!==semester){
   location.assign('?v=10'+(semester?'':'&exam=2')+'#answers/'+compact)
   return
  }
  const {sheet,page:chosen,error:message}=lookupCode(input.value,[...Object.values(state.earlierSheets),...state.history])
  if(message){
   box.replaceChildren()
   error.textContent=message
   input.setAttribute('aria-invalid','true')
   input.focus();input.select()
   return
  }
  input.removeAttribute('aria-invalid')
  error.textContent=''
  input.value=pageCode(sheet,chosen)
  const address=n=>'#answers/'+pageCode(sheet,n).replaceAll(' ','')
  if(sheet.paperMock)mockKey(box,sheet,chosen,address)
  else{
   const items=listFor(sheet)
   const links=[1,2,3,0].map(n=>`<a href="${address(n)}" ${chosen===n?'aria-current="page"':''}>${n?'Page '+n:'All 12'}</a>`).join('')
   const lists=stages.map((name,i)=>{
    if(chosen&&chosen!==i+1)return ''
    const answers=items.slice(i*4,i*4+4).map(q=>answerRow(q)).join('')
    return `<section class="answerGroup"><h3>${name} <small>Page ${i+1} &nbsp; · &nbsp; ${pageCode(sheet,i+1)}</small></h3>
     <div class="taskList">${answers}</div></section>`
   }).join('')
   box.innerHTML=`<div class="lookupHeader">
    <div><div class="eyebrow">Question ${sheet.topic} &nbsp; · &nbsp; Sheet ${paperID(sheet)}</div>
     <h2 tabindex="-1" id="answerHeading">${esc(original[sheet.topic-1].title)}</h2></div>
    <div class="pageTabs" role="group" aria-label="Select answers">${links}</div>
   </div>
   <p class="answerHint">Select an answer to see the question and solution.</p>
   ${lists}
   <div class="lookupEnd">${btn('Check another code','anotherCode','secondary','reload')}</div>`
  }
  history.replaceState(null,'',address(chosen))
  $('#answerHeading').focus({preventScroll:true})
  if(window.innerWidth<=665)box.scrollIntoView({block:'start'})
 }
 $('#lookupForm').onsubmit=e=>{e.preventDefault();show()}
 input.oninput=()=>{
  error.textContent='';input.removeAttribute('aria-invalid')
  if(box.childElementCount){box.replaceChildren();history.replaceState(null,'','#answers')}
 }
 if(code)show()
 else input.focus({preventScroll:true})
}


function router(){
 openPlan()
 let [dest,n,t]=location.hash.slice(1).split('/')
 if(expired())return
 switch(dest){
  case 'sheet':openPaper(+n);break
  case 'previous':openPaper(+n,true);break
  case 'answers':answerLookup(n||'');break
  case 'learn':lesson(+n,+t||0);break
  case 'practice':practise();break
  case 'test':test();break
  case 'mock':mock();break
  case 'progress':myProgress();syncHistory();break
  case 'result':results(+n);break
  default:home()
 }
}
document.addEventListener('input',e=>{
 const el=e.target,k=el.dataset.q,w=el.dataset.work
 if(el.id==='only')$('.reading').classList.toggle('onlywrong',el.checked)
 if(currentPaper&&['correct','incorrect'].includes(el.id))return editTally(el)
 if(!k&&!w)return
 const s=el.closest('.exam')?state.test:state.practice
 if(!s||s.checked)return
 if(k){s.answers[k]??=[];s.answers[k][+el.dataset.i]=el.value}
 if(w)s.work[w]=el.value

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
 const group=e.target.closest('[data-freq]')
 if(group){
  const card=group.closest('.tallyDemo'),row=group.dataset.freq
  for(const el of card.querySelectorAll('[data-freq]'))el.setAttribute('aria-pressed',el===group)
  for(const el of card.querySelectorAll('[data-row]'))el.classList.toggle('picked',el.dataset.row===row)
  for(const el of card.querySelectorAll('[data-value]'))el.classList.toggle('lit',el.dataset.value===row)
  for(const el of card.querySelectorAll('[data-caption]'))el.hidden=el.dataset.caption!==row
  return
 }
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
 const lock=e.target.closest('[data-parent]')
 if(lock){levels.open(+lock.dataset.parent);return}
 const control=e.target.closest('[data-do]')
 if(!control)return
 const [action,arg]=control.dataset.do.split(':'),num=Number(arg)
 if(action!=='close'&&expired())return
 const prior=state.history.find(h=>h.finished===num)
 switch(action){
 case 'print':window.print();break
 case 'anotherCode':jump('answers');break
 case 'showkey':setKey(true,true);break
 case 'hidekey':setKey(false,true);break
 case 'record':$('.tally').scrollIntoView({block:'center'});$('#correct').focus({preventScroll:true});break
 case 'savesheet':saveSheet();break
 case 'resheet':replaceSheet();break
 case 'similar':if(prior?.selfMark)targeted(prior);break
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
 case 'freshmock':case 'newmock':replaceMock();break
 case 'starttimer':case 'pausetimer':case 'resettimer':changeClock(action);break
 case 'recordmock':$('#mockTotal').focus();$('#mockMark').scrollIntoView({block:'center'});break
 case 'testpart':state.test.at=num;save();test();break
 case 'submit':submit();break
 case 'close':modal.close();break
 case 'confirm':modal.close();proceed?.();break
 case 'retry':case 'reset':{
  if(!prior)break
  if(action==='reset'&&!prior.topic){replaceMock();break}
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
document.addEventListener('visibilitychange',()=>{if(!document.hidden){expired();if($('.paperClock'))renderClock();if($('.cards')&&deviceCode()&&!syncBusy)levels.store.sync()}})
setInterval(()=>{if(state.test?.deadline)expired()},1500)
router()
if(location.hash!=='#progress'&&(state.history.length||deviceCode()))syncHistory()
