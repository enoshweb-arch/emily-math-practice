import {deviceCode,syncLevels} from './sync.js?v=10'

// Parent checks use a separate record on the existing encrypted backup service.
// There is no PIN, signing key, or PIN verifier in the web bundle.
import {verifyParent} from './sync.js?v=10'
const attemptKey='meadow.parent.attempts.v1'
function read(key){
 try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}
}
let attempts={}
function limit(value){
 attempts=value
 try{localStorage.setItem(attemptKey,JSON.stringify(value))}catch{}
}
async function check(pin){
 const tries={...attempts,...read(attemptKey)}
 const wait=Math.ceil((tries.until-Date.now())/1000)
 if(wait>0)throw Error('Please wait '+wait+' seconds before trying again.')
 if(!globalThis.crypto?.subtle)throw Error('Open the secure version of Maths Meadow to use parent controls.')
 let ok
 try{ok=await verifyParent(pin)}
 catch{throw Error('Connect to the internet to unlock parent controls, then try again.')}
 if(ok){
  limit({count:0,until:0})
  return
 }else{
  const count=(tries.count||0)+1
  if(count>=5){
   limit({count:0,until:Date.now()+60000})
   throw Error('Too many tries. Please wait one minute.')
  }
  limit({count,until:0})
  throw Error('That PIN didn’t match. Please try again.')
 }
}

const latest=(...maps)=>{
 const out={}
 for(const map of maps)for(const [id,r] of Object.entries(map)){
  const prev=out[id]
  if(!prev||r.at>prev.at||r.at===prev.at&&r.nonce>prev.nonce)out[id]=r
 }
 return out
}
export function levelStore(exam,refresh){
 const key='meadow.levels.v1.'+exam, max=exam===1?16:26
 const permits=new WeakMap()
 let records={}
 function clean(data){
  const valid={}
  if(!data||typeof data!=='object')return valid
  for(let id=1;id<=max;id++){
   const r=data[id]
   if(!r)continue
   const {level,at,nonce}=r
   if(Number.isInteger(level)&&level>=0&&level<=4&&Number.isSafeInteger(at)&&at>0&&
      typeof nonce==='string'&&/^[a-f0-9]{16}$/.test(nonce))valid[id]={level,at,nonce}
  }
  return valid
 }
 function update(value,persist=false){
  const next=latest(records,value),json=JSON.stringify(next)
  if(json===JSON.stringify(records))return
  if(persist)localStorage.setItem(key,json)
  records=next
  if(!persist)refresh()
 }
 records=clean(read(key))
 window.addEventListener('storage',e=>{
  if(e.key===key)update(clean(read(key)))
 })
 async function unlock(pin,id){
  await check(pin)
  const permit={}
  permits.set(permit,{id,expires:Date.now()+120000})
  return permit
 }
 function set(id,level,permit){
  const grant=permits.get(permit)
  if(!grant||grant.id!==id||grant.expires<Date.now()||!Number.isInteger(level)||level<0||level>4||
    !Number.isInteger(id)||id<1||id>max)throw Error('Please reopen the topic and enter your PIN.')
  // Zero records an explicit reset so a stale device cannot undo it.
  const current=latest(records,clean(read(key)))
  const at=Math.max(Date.now(),(current[id]?.at||0)+1)
  const nonce=Array.from(crypto.getRandomValues(new Uint8Array(8)),v=>v.toString(16).padStart(2,'0')).join('')
  try{
   if(!deviceCode(true))throw Error()
   update({...current,[id]:{level,at,nonce}},true)
   permits.delete(permit)
  }catch{throw Error('Couldn’t save. Allow browser storage and try again.')}
 }
 async function sync(){
  try{
   const code=deviceCode()
   if(!code)return true
   const merged=await syncLevels(code,other=>latest(records,clean(other)))
   if(!merged||code!==deviceCode())return false
   const before=records
   update(merged,true)
   if(before!==records)refresh()
   return true
  }catch{return false}
 }
 return {get:id=>records[id]?.level||0,unlock,set,sync}
}
