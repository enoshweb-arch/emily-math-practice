// All pixel processing and neural inference happen on the reader's device.
// The recognition stage has no access to the answer key.
import {corners,cellX,cellY,bitX,bitY,codeBits} from './paper.js?v=3'

let pending
async function model(){
 if(!pending)pending=fetch(new URL('./pen-model.json',import.meta.url)).then(async r=>{
  if(!r.ok)throw Error()
  return loadNetwork(await r.json())
 }).catch(()=>{pending=null;throw Error('The handwriting reader could not load. Check your connection or type your answers.')})
 return pending
}
export function loadNetwork({chars,layers}){
 // Compact, quantised feed-forward character classifier.
 for(const layer of layers)layer.w=Int8Array.from(atob(layer.weights),c=>c.charCodeAt(0))
 return (input,allowed)=>{
  let a=input
  for(const layer of layers){
   const next=[]
   for(let i=0;i<layer.bias.length;i++){
    let t=0,k=i*a.length
    for(let j=0;j<a.length;j++)t+=layer.w[k+j]*a[j]
    const z=layer.bias[i]+t*layer.scale
    next.push(layer===layers.at(-1)?z:Math.max(z,0))
   }
   a=next
  }
  const candidates=Array.from(chars,(c,i)=>[c,a[i]]).sort((a,b)=>b[1]-a[1])
  const [c,top]=candidates.find(([c])=>allowed.includes(c))
  const prob=1/candidates.reduce((total,[,value])=>total+Math.exp(value-top),0)
  // A short descender can make a handwritten y look like v or 4. Use only
  // the prompt alphabet and keep the ambiguity visible for human review.
  if(c==='4'&&prob<.8&&allowed.includes('y')&&!allowed.includes('v')){
    const close=candidates.slice(0,3).map(([letter])=>letter)
    if(close.includes('y')&&close.includes('v'))return ['y',.38]
  }
  return [c,prob]
 }
}
function project(dest){
 const a=[]
 for(let i=0;i<4;i++){
  const [x,y]=corners[i],[u,v]=dest[i]
  a.push([x,y,1,0,0,0,-x*u,-y*u,u],[0,0,0,x,y,1,-x*v,-y*v,v])
 }
 for(let col=0;col<8;col++){
  let k=col
  for(let j=col+1;j<8;j++)if(Math.abs(a[j][col])>Math.abs(a[k][col]))k=j
  ;[a[col],a[k]]=[a[k],a[col]]
  const d=a[col][col]
  if(Math.abs(d)<1e-10)return null
  for(let i=col;i<9;i++)a[col][i]/=d
  for(let j=0;j<8;j++)if(j!==col){
   const f=a[j][col]
   for(let i=col;i<9;i++)a[j][i]-=f*a[col][i]
  }
 }
 const [p,q,r,s,t,u,v,w]=a.map(row=>row[8])
 return (x,y)=>[(p*x+q*y+r)/(v*x+w*y+1),(s*x+t*y+u)/(v*x+w*y+1)]
}
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
// Locate dense, roughly square components in an image reduced to about 1000 px.
function markers(gray,W,H){
 const step=Math.max(1,Math.round(Math.max(W,H)/1000)),w=Math.floor(W/step),h=Math.floor(H/step)
 const mask=new Uint8Array(w*h),hist=new Uint32Array(256),queue=new Int32Array(w*h)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)hist[gray[y*step*W+x*step]]++
 let white=255,total=0
 while(white>0&&(total+=hist[white])<.22*w*h)white--
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++)mask[y*w+x]=gray[y*step*W+x*step]<white*.56?1:0
 const out=[],side=Math.min(w,h)
 for(let i=w+1;i<mask.length-w;i++){
  if(!mask[i])continue
  let n=1,minx=w,miny=h,maxx=0,maxy=0,sx=0,sy=0
  mask[i]=0;queue[0]=i
  for(let j=0;j<n;j++){
   const k=queue[j],x=k%w,y=Math.floor(k/w)
   sx+=x;sy+=y
   minx=Math.min(minx,x);maxx=Math.max(maxx,x);miny=Math.min(miny,y);maxy=Math.max(maxy,y)
   for(const t of [k-1,k+1,k-w,k+w])if(mask[t]){mask[t]=0;queue[n++]=t}
  }
  const b=maxx-minx+1,d=maxy-miny+1
  if(n<side*side*.00009||n>side*side*.0056||n/(b*d)<.43||b/d<.48||d/b<.48)continue
  out.push([sx/n*step,sy/n*step,n])
 }
 return out.sort((a,b)=>b[2]-a[2]).slice(0,23)
}
function locate(gray,W,H,id){
 const pts=markers(gray,W,H),bits=codeBits(id)
 const get=([x,y])=>gray[Math.round(y)*W+Math.round(x)]??255
 let mismatch=false
 for(let a=0;a<pts.length;a++)for(let b=a+1;b<pts.length;b++)for(let c=b+1;c<pts.length;c++)for(let d=c+1;d<pts.length;d++){
  if(pts[a][2]>pts[d][2]*4)continue
  let cornersFound=[pts[a],pts[b],pts[c],pts[d]]
  const sum=i=>cornersFound.reduce((n,p)=>n+p[i],0)/4,cx=sum(0),cy=sum(1)
  const angle=p=>Math.atan2(p[1]-cy,p[0]-cx)
  cornersFound.sort((p,q)=>angle(p)-angle(q))
  const lengths=cornersFound.map((p,i)=>distance(p,cornersFound[(i+1)%4]))
  if(Math.min(...lengths)<Math.min(W,H)*.26||Math.max(...lengths)>3.3*Math.min(...lengths))continue
  const area=cornersFound.reduce((acc,[x,y],i)=>acc+x*cornersFound[(i+1)%4][1]-y*cornersFound[(i+1)%4][0],0)/2
  if(area<.185*W*H||area>W*H||area/(170*243)*41>pts[a][2]*7.5)continue
  for(let j=0;j<4;j++){
   if((lengths[j]+lengths[(j+2)%4])/(lengths[(j+1)%4]+lengths[(j+3)%4])>.98)continue
   const xy=project([...cornersFound.slice(j),...cornersFound.slice(0,j)])
   if(!xy)continue
   let result='',contrast=0
   for(let i=0;i<bits.length;i++){
    const x=bitX(i),avg=y=>(get(xy(x-.38,y))+get(xy(x+.38,y))+get(xy(x,y+.27)))/3
    const delta=(avg(bitY-2.65)+avg(bitY+2.65))/2-avg(bitY)
    result+=delta>53?'1':'0';contrast+=Math.max(delta,0)
   }
   if(result===bits)return xy
   if(contrast>680&&result.startsWith('11010110')&&result.endsWith('01110'))mismatch=true
  }
 }
 if(mismatch)throw Error('This is a different worksheet. Scan the QR code printed on the answer sheet you photographed.')
 throw Error('Could not line up the answer sheet. Lay it flat, keep all four black squares in view and fill the frame. Use even lighting and try again.')
}

function symbol(block,size,allowed,net){
 const hist=new Uint32Array(256)
 for(const v of block)hist[v]++
 let white=255,n=0
 while(white>0&&(n+=hist[white])<block.length*.25)white--
 const threshold=white-Math.max(46,.29*white)
 // Suppress isolated pixels from paper texture and the printed grid.
 const ink=new Uint8Array(block.length)
 let x0=size,y0=size,x1=0,y1=0,count=0
 for(let y=1;y<size-1;y++)for(let x=1;x<size-1;x++){
  const k=y*size+x
  if(block[k]>=threshold)continue
  if(block[k-1]>=threshold&&block[k+1]>=threshold&&block[k+size]>=threshold&&block[k-size]>=threshold)continue
  ink[k]=1;count++
  x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)
 }
 if(count<5)return [' ',1]
 const w=x1-x0+1,h=y1-y0+1
 if(w<.29*size&&h<.29*size&&allowed.includes('.'))return ['.',count<10||y0<size*.47 ? .42 : .87]
 if(w<.16*size&&h<.16*size)return [' ',.3]
 if(w>h*2.85&&allowed.includes('-'))return ['-',.95]
 if(w*6<h)return ['1',.87]
 const scale=14/Math.max(w,h),tw=Math.max(1,Math.round(scale*w)),th=Math.max(1,Math.round(scale*h))
 const input=new Float32Array(256)
 for(let y=0;y<th;y++)for(let x=0;x<tw;x++){
   let sum=0
   for(let a=0;a<4;a++)for(let b=0;b<4;b++)
    sum+=ink[(y0+Math.floor((y+(a+.5)/4)*h/th))*size+x0+Math.floor((x+(b+.5)/4)*w/tw)]
   input[(y+Math.floor((16-th)/2))*16+x+Math.floor((16-tw)/2)]=sum/16
 }
 const [char,prob]=net(input,allowed)
 return [char,Math.min(prob,(count<17||w>size*.92||h>size*.92) ? .4 : 1)]
}
export function alphabet(q){
 const digits='0123456789'
 if(q.kind==='algebra'||q.kind==='simplify'){
  const vars=(q.expr+' '+q.p+' '+(q.diagram||[]).join(' ')).match(/\b[abhkmnstvxyz]\b|(?<=\d)[abhkmnstvxyz]/g)||[]
  return digits+'+-/()^'+vars.join('')+(q.id===5?'mn':'')
 }
 return digits+([8,9,11,12,13,14].includes(q.id)?'/':'')+([3,9,10].includes(q.id)?'.':'')+(q.id===4?'-':'')
}
export function readPixels(gray,W,H,id,specs,net){
 const xy=locate(gray,W,H,id)
 const get=(x,y)=>{const [u,v]=xy(x,y);return gray[Math.round(v)*W+Math.round(u)]??255}
 const rows=[]
 for(let i=0;i<20;i++){
  const spec=specs[i],size=44,y=cellY(i),letters=[]
  for(let j=0;j<16;j++){
    const block=new Uint8Array(size*size)
    for(let b=0;b<size;b++)for(let a=0;a<size;a++)
     block[b*size+a]=get(cellX(j)+.63+(a+.5)/size*8.24,y+.48+(b+.5)/size*7.74)
    letters.push(symbol(block,size,spec.alphabet,net))
  }
  const join=arr=>arr.map(l=>l[0]).join('').trim().replace(/ +/g,' ')
  const values=spec.double?[join(letters.slice(0,8)),join(letters.slice(8))]:[join(letters)]
  const crop=new Uint8Array(760*44)
  for(let b=0;b<44;b++)for(let a=0;a<760;a++)crop[b*760+a]=get(17+a/5,y+b/5)
  rows.push({values,crop,unsure:letters.some(l=>l[1]<.8)||values.some(v=>!v)})
 }
 return rows
}

export async function readPhoto(file,items,id){
 if(!file||file.size>32*1024*1024)throw Error('Choose one answer sheet photo smaller than 32 MB.')
 const net=await model()
 const url=URL.createObjectURL(file),im=new Image()
 try{
  im.src=url
  try{await im.decode()}catch{throw Error('The image could not be opened. Take a new photo or select a JPEG or PNG file.')}
  const scale=Math.min(1,2160/Math.max(im.naturalWidth,im.naturalHeight))
  const canvas=document.createElement('canvas'),w=canvas.width=Math.round(im.naturalWidth*scale),h=canvas.height=Math.round(im.naturalHeight*scale)
  if(Math.min(w,h)<490)throw Error('The image is too small. Use a full-size photo of just the answer sheet.')
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='white';ctx.fillRect(0,0,w,h)
  ctx.drawImage(im,0,0,w,h)
  const pixels=ctx.getImageData(0,0,w,h).data,gray=new Uint8Array(w*h)
  for(let i=0;i<gray.length;i++)gray[i]=(pixels[4*i]*2+pixels[4*i+1]*3+pixels[4*i+2])/6
  const specs=items.map(q=>({alphabet:alphabet(q),double:!!q.cells}))
  return readPixels(gray,w,h,id,specs,net)
 }finally{URL.revokeObjectURL(url)}
}
export function showCrop(canvas,bytes){
 canvas.width=760;canvas.height=44
 const ctx=canvas.getContext('2d'),image=ctx.createImageData(760,44)
 for(let i=0;i<bytes.length;i++){
   image.data[4*i]=image.data[4*i+1]=image.data[4*i+2]=bytes[i]
   image.data[4*i+3]=255
 }
 ctx.putImageData(image,0,0)
}
