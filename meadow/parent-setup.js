// Scores and topic levels use separate encrypted backups. Drafts and working notes stay here.
const url='https://xjmsrfkrqxocnrtogqip.supabase.co/functions/v1/maths-meadow-progress'
const encoder=new TextEncoder()
function b64(bytes){
 let s=''
 for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192))
 return btoa(s).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
const un64=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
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
async function unpack(key,ciphertext){
 const bytes=un64(ciphertext)
 const payload=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},key,bytes.slice(12))
 return new TextDecoder().decode(payload)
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
const form=document.querySelector('form'),status=form.querySelector('p[role]')
form.onsubmit=async e=>{
 e.preventDefault()
 const proof=form.querySelector('#proof').value.trim(),pin=form.querySelector('#pass').value
 form.reset()
 if(await tokenHash(proof)!==receiptHash||!/^\d{4}$/.test(pin)){status.textContent='Invalid installation credentials.';return}
 const btn=form.querySelector('button')
 btn.disabled=true
 try{
  status.textContent='Registering…'
  const {auth,key}=await parentIdentity(pin)
  const prior=await request(auth,{action:'read'})
  if(!prior.revision)await request(auth,{action:'save',revision:prior.revision,ciphertext:await packet(key,proof)})
  const seen=await request(auth,{action:'read'})
  status.textContent=seen.revision&&await unpack(key,seen.ciphertext)===proof?'Registration confirmed.':'Registration unavailable.'
 }catch(err){status.textContent='Registration unavailable. '+err.message}
 finally{btn.disabled=false}
}
