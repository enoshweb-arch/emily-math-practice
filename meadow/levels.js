import {icon} from './art.js?v=4'
import {esc} from './maths.js?v=8'
import {levelStore} from './levelStore.js?v=10'

// The lock is a sibling of the lesson link, with a separate keyboard and touch target.
export function parentLevels({semester,original,automaticLevel,skillLabel,skillStages,refresh,toast}){
 const exam=semester?2:1, store=levelStore(exam,refresh)
 const dialog=document.createElement('dialog')
 dialog.className='parentDialog'
 dialog.setAttribute('aria-labelledby','parentTitle')
 document.body.append(dialog)
 let timer,active
 const close=()=>{
  clearTimeout(timer)
  active=null
  dialog.replaceChildren()
  if(dialog.open)dialog.close()
 }
 dialog.oncancel=e=>{e.preventDefault();close()}
 window.addEventListener('pagehide',close)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)close()})
 const get=id=>store.get(id)
 function button(t){
  const manual=!!get(t.id), label=manual?'Edit parent level':'Set parent level'
  return `<button type="button" class="topicLock${manual?' assigned':''}" data-parent="${t.id}"
   title="${label}" aria-label="${label} for ${esc(t.title)}" aria-haspopup="dialog">${icon('lock',16)}</button>`
 }
 function panel(t,body,action){
  dialog.innerHTML=`<form autocomplete="off" novalidate>
    <div class="parentBadge">${icon('lock',16)} Parent access <span>·</span> Exam ${exam} <span>·</span> ${semester?'Exercise':'Question'} ${t.id}</div>
    <h2 id="parentTitle">${esc(t.title)}</h2>
    ${body}
    <p class="levelError" role="alert"></p>
    <div class="parentButtons">
     <button class="btn secondary" type="button">Cancel</button>
     <button class="btn primary" type="submit">${action}</button>
    </div>
   </form>`
  const form=dialog.querySelector('form')
  form.querySelector('[type=button]').onclick=close
  return form
 }
 function open(id){
  const t=original[id-1]
  if(!t||dialog.open)return
  const form=panel(t,`<label class="pinPrompt" for="levelPin">Enter your 4-digit parent PIN to set the level.</label>
   <input type="password" id="levelPin" aria-label="Parent PIN" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" required>`,'Unlock')
  const input=form.querySelector('input'),error=form.querySelector('[role=alert]'),submit=form.querySelector('[type=submit]')
  input.oninput=()=>{
   input.value=input.value.replace(/[^0-9]/g,'').slice(0,4)
   input.removeAttribute('aria-invalid')
   error.textContent=''
  }
  const fail=text=>{
   input.setAttribute('aria-invalid','true')
   error.textContent=text
   submit.disabled=input.readOnly=false
   submit.textContent='Unlock'
   input.focus()
  }
  form.onsubmit=async e=>{
   e.preventDefault()
   if(submit.disabled)return
   if(input.value.length!==4)return fail('Enter all four digits.')
   error.textContent=''
   submit.disabled=input.readOnly=true
   submit.textContent='Checking…'
   try{
    const pending=store.unlock(input.value,id)
    input.value=''
    const grant=await pending
    if(!form.isConnected)return
    active=grant
    timer=setTimeout(()=>{close();toast('Parent controls locked. Enter your PIN again to edit.')},120000)
    choose(t)
   }catch(err){
    if(form.isConnected)fail(err.message)
   }
  }
  dialog.showModal()
  input.focus({preventScroll:true})
 }
 function choose(t){
  const id=t.id, initial=get(id), auto=automaticLevel(id)
  const option=(value,content)=>`<label class="levelOption">
   <input type="radio" name="level" value="${value}" ${value===initial?'checked':''}>
   ${content}<span class="levelTick">${icon('check',16)}</span></label>`
  const form=panel(t,`<fieldset>
   <legend>Choose a level</legend>
   ${skillStages.map((_,i)=>option(i+1,skillLabel(i+1))).join('')}
   ${option(0,'<span class="autoLabel">'+icon('reload',17)+' Automatic</span><small>'+skillStages[auto-1]+'</small>')}
   </fieldset>
   <p class="levelHelp">Your choice stays until you change it. Automatic uses the starting level and best score. Scores stay unchanged.</p>`,'Save level')
  const submit=form.querySelector('[type=submit]'),err=form.querySelector('[role=alert]')
  form.querySelector('input:checked').focus({preventScroll:true})
  form.onsubmit=async e=>{
   e.preventDefault()
   if(!active||submit.disabled)return
   const level=Number(form.elements.level.value)
   submit.disabled=true
   submit.textContent='Saving…'
   form.querySelector('fieldset').disabled=true
   try{
    await store.set(id,level,active)
    if(form.isConnected)close()
    refresh(id)
    store.sync().then(ok=>{if(!ok)toast('Level saved on this device. Open My progress to sync when online.')})
    toast(t.title+' · '+(level?skillStages[level-1]:'Automatic ('+skillStages[automaticLevel(id)-1]+')'))
   }catch(ex){
    if(!form.isConnected)return
    submit.disabled=false
    submit.textContent='Save level'
    form.querySelector('fieldset').disabled=false
    err.textContent=ex.message
   }
  }
 }
 return {get,button,open,close,store}
}
