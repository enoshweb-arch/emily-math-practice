// Scores and topic levels use separate encrypted backups. Drafts and working notes stay here.
const url='https://xjmsrfkrqxocnrtogqip.supabase.co/functions/v1/maths-meadow-progress'
const semester=new URLSearchParams(globalThis.location?.search||'').get('exam')==='2'
const parts=semester?(await import('./semester.js?v=9')).counts:[6,7,4,4,5,7,3,6,5,3,6,7,1,2,1,2]
const profile=semester?'meadow.semester.private.v1':'meadow.private.v1', encoder=new TextEncoder()
function b64(bytes){
 let s=''
 for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192))
 return btoa(s).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
const un64=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
export function deviceCode(make=false){
 try{
  let code=localStorage.getItem(profile)
  if(!code&&make){
    code=b64(crypto.getRandomValues(new Uint8Array(32)))
    localStorage.setItem(profile,code)
  }
  return code
 }catch{return null}
}
async function identity(code,levels=false){
 if(!code||!/^[A-Za-z0-9_-]{43}$/.test(code)||b64(un64(code))!==code)throw new Error('code')
 const key=await crypto.subtle.importKey('raw',un64(code),'AES-GCM',false,['encrypt','decrypt'])
 const prefix=(semester?'meadow:semester:v1:':'meadow:profile:v1:')+(levels?'levels:':'')
 const hash=await crypto.subtle.digest('SHA-256',encoder.encode(prefix+code))
 const auth=Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')
 return {key,auth}
}
async function packet(key,text){
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,encoder.encode(text))
 const bytes=new Uint8Array(data.byteLength+12)
 bytes.set(iv);bytes.set(new Uint8Array(data),12)
 return b64(bytes)
}
async function request(auth,params){
 const abort=new AbortController(), t=setTimeout(()=>abort.abort(),12000)
 try{
  const res=await fetch(url,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',
   signal:abort.signal,headers:{'Content-Type':'application/json','X-Meadow-Auth':auth},body:JSON.stringify(params)})
  if(res.status===409)return null
  if(!res.ok)throw Error('service')
  return await res.json()
 }finally{clearTimeout(t)}
}
const pack=rows=>JSON.stringify(rows.map(({work,...rest})=>rest))
export function mergeResults(local,remote){
 const merged=new Map()
 for(const item of [...remote,...local])merged.set(item.finished,item)
 return [...merged.values()].sort((a,b)=>b.finished-a.finished).slice(0,60)
}
function validSelfMark(r){
 if(r.selfMark===undefined)return true
 const m=r.selfMark
 if(!m||!r.worksheet||r.keys||r.draws?.[r.topic-1]?.length!==12||r.total!==12||
    !Number.isInteger(m.correct)||m.correct!==r.earned||m.correct<0||m.correct>12||
    Math.round(1000*m.correct/12)/10!==r.pct)return false
 const valid=xs=>Array.isArray(xs)&&new Set(xs).size===xs.length&&xs.every(n=>Number.isInteger(n)&&n>=1&&n<=12)
 return valid(m.wrong)&&valid(m.hard)&&m.wrong.length<=12-m.correct
}
export async function sync(rows,linkCode=null){
 const code=linkCode||deviceCode(!!rows.length)
 if(!code)return null
 const {key,auth}=await identity(code)
 for(let i=0;i<3;i++){
  const {revision,ciphertext}=await request(auth,{action:'read'})
  // A parent can set a level before the first completed practice.
  if(!revision&&linkCode){
   const levels=await identity(code,true)
   const backup=await request(levels.auth,{action:'read'})
   if(!backup?.revision||!Object.keys(JSON.parse(await unpack(levels.key,backup.ciphertext))).length)throw Error('empty')
  }
  const prior=revision?await unpack(key,ciphertext):'[]'
  const remote=JSON.parse(prior)
  if(!Array.isArray(remote)||remote.length>60||!remote.every(v=>v&&Number.isSafeInteger(v.finished)&&Number.isInteger(v.seed)&&['test','practice'].includes(v.mode)))throw Error('data')
  for(const r of remote){
   if(!validSelfMark(r)||(r.worksheet!==undefined&&(r.worksheet!==true||!r.topic||!r.draws||r.mode!=='practice'))||
      !(r.topic===null||Number.isInteger(r.topic)&&r.topic>=1&&r.topic<=parts.length)||
      ![r.pct,r.earned,r.total].every(n=>Number.isFinite(n)&&n>=0&&n<=100)||
      !(r.keys===null||Array.isArray(r.keys)&&r.keys.length<=69&&r.keys.every(k=>typeof k==='string'&&/^[0-9]{1,2}:(?:[0-9]|1[0-9])$/.test(k)))||
      (r.draws!=null&&(!Array.isArray(r.draws)||(r.draws.length!==parts.length&&!(semester&&r.draws.length===25&&(!r.topic||r.topic<=25)))||!r.draws.every((v,i)=>
        r.topic&&r.topic!==i+1?v===null:Array.isArray(v)&&(r.worksheet?[12,20].includes(v.length):v.length===(r.topic?10:parts[i]))&&v.every(n=>Number.isInteger(n)&&n>0&&n<=4000000009))))||
      !r.answers||typeof r.answers!=='object'||!Object.values(r.answers).every(a=>Array.isArray(a)&&a.every(v=>v===null||typeof v==='string'&&v.length<=84)))throw Error('data')
   r.work={}
  }
  const merged=mergeResults(rows,remote),text=pack(merged)
  if(prior!==text){
   const updated=await request(auth,{action:'save',revision,ciphertext:await packet(key,text)})
   if(!updated)continue
  }
  if(linkCode)localStorage.setItem(profile,code)
  return merged
 }
 throw Error('retry')
}

async function unpack(key,ciphertext){
 const bytes=un64(ciphertext)
 const payload=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},key,bytes.slice(12))
 return new TextDecoder().decode(payload)
}
// Revision checks allow independent edits to different topics on linked devices.
export async function syncLevels(code,combine){
 const {key,auth}=await identity(code,true)
 for(let i=0;i<3;i++){
  const {revision,ciphertext}=await request(auth,{action:'read'})
  const prior=revision?await unpack(key,ciphertext):'{}'
  const merged=await combine(JSON.parse(prior))
  if(deviceCode()!==code)return
  const text=JSON.stringify(merged)
  if(prior===text)return merged
  if(await request(auth,{action:'save',revision,ciphertext:await packet(key,text)}))return merged
 }
 throw Error('retry')
}

// This public commitment is to a random 256-bit receipt, independent of the PIN.
// Only the encrypted service holds the receipt. Each unlock needs a server read.
const receiptHash='vU5r0h_gvCOfwMTfLBYXo1ykeGX1k2AqU7RfHgYMxaw'
const tokenHash=async text=>b64(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(text))))
async function parentIdentity(pin){
 const material=await crypto.subtle.importKey('raw',encoder.encode(pin),'PBKDF2',false,['deriveBits'])
 const bytes=new Uint8Array(await crypto.subtle.deriveBits({
  name:'PBKDF2',salt:encoder.encode('meadow:guard:v1:'+receiptHash),iterations:700000,hash:'SHA-256'
 },material,512))
 const key=await crypto.subtle.importKey('raw',bytes.slice(0,32),'AES-GCM',false,['decrypt','encrypt'])
 const auth=Array.from(bytes.slice(32),v=>v.toString(16).padStart(2,'0')).join('')
 return {auth,key}
}
export async function verifyParent(pin){
 if(!/^[0-9]{4}$/.test(pin))return false
 const {auth,key}=await parentIdentity(pin)
 const result=await request(auth,{action:'read'})
 if(!result||!('revision' in result))throw Error('service')
 if(!result.revision)return false
 return (await tokenHash(await unpack(key,result.ciphertext)))===receiptHash
}
