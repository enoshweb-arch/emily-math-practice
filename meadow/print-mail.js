import {paperID,part,stages,stageIndex} from './paper.js?v=4'
import {materialize} from './drills.js?v=4'

// Recipients come only from a parent-supplied setup fragment. The page removes
// that fragment before pairing. No email addresses are present in the repository.
// This browser preference is separate from the private score backup.
const pairing='meadow.print.pair.v1',queue='meadow.print.outbox.v1'
let destinations=null, delivering=false, openDialog=false
function readPair(token){
 if(!token||!/^[a-zA-Z0-9_-]{8,800}$/.test(token))throw Error('Invalid setup')
 const pair=JSON.parse(atob(token.replaceAll('-','+').replaceAll('_','/')))
 if(!Array.isArray(pair)||pair.length!==2||pair.some(v=>
  typeof v!=='string'||v.length>254||!/^[A-Za-z0-9._+-]+@[A-Za-z0-9.-]+[.][A-Za-z]{2,}$/.test(v)))throw Error('Invalid recipients')
 return pair
}
export function answerKey(s){
 const items=materialize(s)[s.topic-1],id=paperID(s)
 const data={Worksheet:id+' · Question '+s.topic+' · '+items.title}
 items.items.forEach(q=>{
  const i=stageIndex(q.number)
  const label='Page '+(i+1)+' · '+stages[i]+' · '+part(q.number)
  data[label]=(q.prefix?q.prefix+' = ':'')+(q.unit==='€'?'€':'')+q.answer+(q.unit&&q.unit!=='€'?' '+q.unit:'')
 })
 return {_subject:'Maths Meadow | '+id+' | '+items.title+' | Answer key',...data}
}
async function post(data){
 const body=JSON.stringify({...data,_cc:destinations[1],_template:'table',_captcha:'false',_url:location.origin+location.pathname})
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),30000)
 try{
  const response=await fetch('https://formsubmit.co/ajax/'+destinations[0],{
    method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},
    credentials:'omit',referrerPolicy:'origin',body,keepalive:true,signal:controller.signal
  })
  const result=await response.json()
  if(!response.ok)throw Error('Unavailable')
  if(/activat|confirm your email/i.test(result.message||''))return 'verify'
  if(String(result.success)!=='true')throw Error('Not accepted')
  return 'accepted'
 }finally{clearTimeout(timer)}
}
let transient=[]
function getQueue(){
 try{return JSON.parse(localStorage.getItem(queue)||'[]')}catch{return transient}
}
function saveQueue(list){
 transient=list
 try{localStorage.setItem(queue,JSON.stringify(list))}catch{}
}
export function mailStatus(){
 if(!destinations)return
 const status=document.querySelector('#printStatus')
 if(!status)return
 if(delivering)status.textContent='Sending the answer key…'
 else if(getQueue().length)status.innerHTML='Answer email pending. Check your connection and activation email. <button class="btn text compact" data-do="retrymail">Retry</button>'
 else status.textContent='Answer emails are enabled on this browser. Opening print preview sends a copy.'
}
async function deliver(){
 if(!destinations||delivering||!getQueue().length)return
 delivering=true;mailStatus()
 let sent=''
 try{
  while(getQueue().length&&destinations){
   const job=getQueue()[0]
   const draws=Array(16).fill(null)
   draws[job.topic-1]=job.values
   const sheet={topic:job.topic,draws}
   if(await post(answerKey(sheet))==='verify')break
   saveQueue(getQueue().filter(j=>j.event!==job.event))
   sent=paperID(sheet)
  }
 }catch{}finally{
  delivering=false;mailStatus()
  const status=document.querySelector('#printStatus')
  if(status&&sent&&!getQueue().length)status.textContent='Answer key for sheet '+sent+' submitted for email delivery.'
 }
}
export function sendPending(){
 if(navigator.locks)return navigator.locks.request('meadow-answer-keys',deliver)
 return deliver()
}
function onPrint(s){
 if(openDialog||!s?.selfMark||!destinations)return
 openDialog=true
 const event=crypto.randomUUID()
 saveQueue([...getQueue(),{event,topic:s.topic,values:s.draws[s.topic-1]}])
 sendPending()
}
export function attachPrint(getPaper){
 window.addEventListener('beforeprint',()=>onPrint(getPaper()))
 window.addEventListener('afterprint',()=>{openDialog=false})
 window.addEventListener('online',sendPending)
}
export function printSheet(s){
 openDialog=false
 onPrint(s)
 window.print()
}
export async function restorePairing(){
 try{
  const token=localStorage.getItem(pairing)
  if(!token)return
  destinations=readPair(token)
  mailStatus()
  await sendPending()
 }catch{}
}
export async function setupMail(token,modal,btn){
 const dialog=(title,text,actions)=>{
   modal.innerHTML='<h2 id="dialogTitle">'+title+'</h2><p>'+text+'</p><div class="actions">'+actions+'</div>'
   if(!modal.open)modal.showModal()
 }
 const done=btn('Close','close','secondary')
 let pair
 try{pair=readPair(token)}catch{
   dialog('Check the link','Open the full private setup link on the device you use for printing.',done)
   return
 }
 const mask=email=>email[0]+'•••@'+email.split('@')[1]
 const names=pair.join(' and ')
 if(destinations&&destinations.join()===pair.join()){
  dialog('Answer emails are on','This browser sends answer keys to '+names+' via FormSubmit. You can turn this off without changing scores.',done+'<button class="btn secondary" id="disableMail">Turn off</button>')
  document.getElementById('disableMail').onclick=()=>{
   localStorage.removeItem(pairing);saveQueue([]);destinations=null
   dialog('Answer emails are off','Open the private setup link to turn them on again.',done)
  }
  return
 }
 dialog('Answer emails for parents','Enable on this browser to send a copy to <b>'+names+'</b> when print preview opens, even if you cancel printing. FormSubmit receives the two addresses and answer key, including the topic and sheet ID. Scores and student answers stay out of the email.<br><br>Confirm the activation email in the first inbox before printing.',btn('Cancel','close','secondary')+'<button class="btn primary" id="enableMail">Enable answer emails</button>')
 document.getElementById('enableMail').onclick=async()=>{
  const enable=document.getElementById('enableMail')
  enable.disabled=true;enable.textContent='Connecting…'
  try{
    localStorage.setItem(pairing,token)
    destinations=pair
    await post({_subject:'Maths Meadow | Answer email setup',Setup:'This browser is set to email a copy of the answer key whenever a worksheet is printed.'})
    if(modal.open)dialog('Check your inbox','If this is your first time, open the FormSubmit activation message in '+mask(pair[0])+' and select Activate Form. Check your spam folder too. Use this browser to print worksheets.',done)
  }catch{
    destinations=null
    try{localStorage.removeItem(pairing)}catch{}
    enable.disabled=false;enable.textContent='Try again'
    if(modal.open)modal.querySelector('p').textContent='Setup could not be confirmed. Allow browser storage, check your connection and try again.'
  }
 }
}
