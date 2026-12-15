export const gcd=(x,y)=>y?gcd(y,x%y):Math.abs(x)
export function rat(n,d=1,improper=false){
 const g=gcd(n,d); n/=g;d/=g
 if(d===1)return String(n)
 return n>d&&!improper?Math.floor(n/d)+' '+n%d+'/'+d:n+'/'+d
}
export const clean=s=>String(s??'').trim().toLowerCase().replace(/[−–]/g,'-').replace(/[·×⋅]/g,'*').replace(/÷/g,'/').replace(/²/g,'^2').replace(/³/g,'^3').replace(/⁴/g,'^4').replace(/,/g,'.').replace(/\s*\/\s*/g,'/')
export const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function math(s){
 return esc(s).replace(/(\d+)\/(\d+)/g,'<span class="frac"><span>$1</span><span>$2</span></span>').replace(/-/g,'−').replace(/\^2/g,'²')
}
// A tiny, closed grammar for the algebra used in these questions.
const add=(a,b,m=1)=>{
 const out={...a}
 for(const [key,c] of Object.entries(b))out[key]=(out[key]||0)+c*m
 return out
}
function multiply(a,b){
 let out={}
 for(const [x,n] of Object.entries(a))for(const [y,m] of Object.entries(b)){
   let k=(x+y).split('').sort().join('')
   if(k.length>5)throw Error()
   out[k]=(out[k]||0)+n*m
 }
 return out
}
function poly(expr){
 const tokens=expr.match(/\d*\.\d+|\d+\.?|[a-z]|[()+*\-^/]/g)||[]
 if(tokens.join('')!==expr.replace(/\s/g,'')||!tokens.length||tokens.length>60)throw Error()
 let i=0
 function factor(){
   const t=tokens[i++]; let a
   if(t==='-'||t==='+')return multiply({'':t==='-'?-1:1},factor())
   if(t==='('){a=sum();if(tokens[i++]!==')')throw Error()}
   else if(/^[a-z]$/.test(t))a={[t]:1}
   else if(t&&Number.isFinite(+t))a={'':Number(t)}
   else throw Error()
   if(tokens[i]==='^'){i++;let p=tokens[i++];if(!['2','3','4'].includes(p))throw Error();let orig=a;for(let j=1;j<+p;j++)a=multiply(a,orig)}
   return a
 }
 function term(){
   let a=factor()
   while(i<tokens.length&&!['+','-',')'].includes(tokens[i])){
    let t=tokens[i]
    if(t==='*'||t==='/')i++
    else if(!/^[a-z(]$/.test(t)&&tokens[i-1]!==')')throw Error()
    let b=factor()
    if(t==='/'){if(Object.keys(b).length!==1||!b[''])throw Error();b={'':1/b['']}}
    a=multiply(a,b)
   }
   return a
 }
 function sum(){let a=term();while(['+','-'].includes(tokens[i])){const op=tokens[i++];a=add(a,term(),op==='-'?-1:1)}return a}
 const res=sum()
 if(i!==tokens.length||Object.values(res).some(x=>!Number.isFinite(x)))throw Error()
 return res
}
function same(a,b){return Object.values(add(a,b,-1)).every(v=>Math.abs(v)<1e-9)}
function result(ok,why=''){return {ok,why}}
export function check(q,value){
 let s=clean(value)
 if(!s)return result(false,'You left this blank. Follow the steps, then try it again.')
 if(s.length>80)return result(false,'Try writing just the final answer.')
 let target=clean(q.answer)
 if(q.kind==='algebra'||q.kind==='simplify'){
  if(q.prefix&&s.includes('=')){
    const [l,r,...rest]=s.split('=')
    if(l.trim()!==q.prefix.toLowerCase()||rest.length)return result(false,'Write the formula for '+q.prefix+'. The left side is already shown.')
    s=r.trim()
  }
  try{
   let a=poly(s),b=poly(target)
   if(!same(a,b)){
     if(s.includes('^')&&!target.includes('^'))return result(false,'Check the power. Adding copies keeps the same letter. Only multiplying a letter by itself makes a square.')
     if(q.rank){
       if(q.id===1&&q.rank===1&&!Object.keys(a).some(Boolean))return result(false,'You have entered a number. These are copies of a letter, so keep the letter after adding the coefficients.')
       if(q.id===6&&b['']&&!a[''])return result(false,'Check the constant. Every term inside the bracket must be multiplied, including the one without a letter.')
       if(q.prefix==='P'&&b['']&&!a[''])return result(false,'Include the numbers on the sides too. The perimeter counts both the letters and the plain numbers.')
       return result(false,q.tip||q.steps[0][0])
     }
     if(q.id===1&&q.part==='b')return result(false,'The last b is one more b. Include its hidden coefficient of 1.')
     if(q.id===1&&['c','f'].includes(q.part))return result(false,'Arrange the terms into matching groups first. Carry the sign in front of every term with it.')
     if(q.id===2&&q.part==='d')return result(false,'Twice means multiply by 2. Take the smaller number away from that result.')
     if(q.id===2&&['e(ii)','f'].includes(q.part))return result(false,'The question asks for the total. Include the first amount as well as the second.')
     if(q.id===5)return result(false,'Which amount changes with the number of items? Multiply that rate by its letter. Count any fixed fee just once.')
     if(q.id===6)return result(false,'Multiply every term in the bracket by the outside factor, including its sign. Then collect matching terms.')
     if(q.id===7||q.id===16)return result(false,q.prefix==='A'?'Area counts the squares inside. Multiply the whole length by the width.':'Trace the outside once and add every side, including the numbers without x.')
     return result(false,q.tip||'Compare each number and letter with the worked steps below.')
   }
   if(q.kind==='simplify'){
     const terms=s.replace(/\s/g,'').replace(/^\+/,'').split(/[+-]/).filter(Boolean)
     if(/[()]/.test(s)||terms.length!==Object.values(b).filter(x=>Math.abs(x)>1e-9).length||terms.some(t=>/\d\*(?=\d)|[a-z]\*?\d|([a-z])\*?\1|^1\*?[a-z]|\//.test(t)))
      return result(false,'Your expression has the right value. Finish simplifying by expanding brackets, combining numbers and collecting each type of term once.')
   }
   return result(true)
  }catch{return result(false,'Write a single expression. Use × for multiplication, / for division and ² for a square.')}
 }
 if(s.includes('%')&&q.unit!=='%')return result(false,'Check the unit. This answer should be an amount, not a percentage.')
 if(q.unit==='%')s=s.replace(/%$/,'').trim()
 if(q.unit==='€')s=s.replace(/^€|€$/,'').trim()
 if(q.unit&&!['€','%'].includes(q.unit)&&s.endsWith(clean(q.unit)))s=s.slice(0,-clean(q.unit).length).trim()
 function parse(text){
   let m=text.match(/^(?:(\d+)\s+)?(\d+)\/(\d+)$/)
   if(m&&+m[3])return Number(m[1]||0)+Number(m[2])/Number(m[3])
   if(/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(text))return Number(text)
   return NaN
 }
 if(!(Math.abs(parse(s)-parse(target))<1e-9)){
   if(q.id===9&&q.unit==='%'&&Math.abs(parse(s)*100-parse(target))<1e-8)return result(false,'You have the decimal. Multiply by 100 to get the percentage.')
   if(q.rank){
     const typed=parse(s),expected=parse(target)
     if(!Number.isFinite(typed))return result(false,'Enter only the final value. For a mixed number leave a space between the whole and the fraction, like 2 1/3.')
     if(q.id===4&&typed===-expected)return result(false,'The size is right. Check the signs when you substitute, especially before a negative number.')
     if(q.id===7&&q.rank<=2){
       const [,l,w]=q.diagram
       if(q.rank===1&&typed===2*(l+w))return result(false,'That is the distance around the rectangle. For the area, count the squares inside by multiplying length by width.')
       if(q.rank===2&&typed===l*w)return result(false,'That is the area. To find the perimeter, add the four edges, including both lengths and both widths.')
     }
     if(q.id===9&&q.unit!=='%'&&Math.abs(typed-expected*100)<1e-8)return result(false,'You have the percentage. Divide by 100 to find its value as a decimal or fraction.')
     if(q.id===8&&q.diagram?.[0]==='bars'){
       const parts=q.diagram.slice(1)
       const sum=parts.reduce((a,[n])=>a+n,0),bottom=parts.reduce((a,[,d])=>a+d,0)
       if(Math.abs(typed-sum/bottom)<1e-8)return result(false,'The denominator tells you the size of each piece. Match the piece sizes first, then combine only the numerators.')
     }
     if(expected>1&&typed<1&&Math.abs(expected%1-typed)<1e-8&&q.kind==='fraction')return result(false,'The fractional part is right. Remember to include the whole units in front of it.')
     if(q.id===16&&q.rank===4&&typed===expected*2)return result(false,'You found the total of the two equal sides. Halve that length to get one side.')
     if(q.id===16&&q.rank===1&&typed*3===expected)return result(false,'That is the length of one side. Go around the whole triangle, counting the three equal sides.')
     return result(false,q.tip||q.steps[0][0])
   }
   if(q.id===8&&q.part==='f')return result(false,'Look at the last sign. You need to subtract the last fraction after making the denominators match.')
   if(q.id===10&&q.part==='c')return result(false,'Start with the part divided by the whole class. Multiply that result by 100.')
   if(q.id===4&&Math.abs(parse(s)+parse(target))<1e-8)return result(false,'Your size is right. Check the negative sign when you substitute b.')
   if(q.id===12||q.id===13)return result(false,'Include the whole numbers. Count all the pieces in each whole before working with the fractions.')
   return result(false,q.tip||'Compare your working with the steps below. Find the first line where your numbers differ.')
 }
 if(['fraction','improper','mixed'].includes(q.kind)){
   if(!/^\d+(?:\s+\d+)?\/\d+$/.test(s)&&target.includes('/'))return result(false,'The value is right. Write it as a fraction in the requested form.')
   if(s.includes('/')){
    let [a,b]=s.split('/'),num=+a.split(/\s+/).at(-1)
    if(gcd(num,+b)>1)return result(false,'The value is right. Divide top and bottom by '+gcd(num,+b)+' to put your answer in simplest form.')
   }
   if(s.replace(/\s+/g,' ')!==target)return result(false,'The value is right. '+(q.kind==='improper'?'Write it as one improper fraction.':target.includes(' ')?'Show the wholes separately as a mixed number.':'Give the simplest form.'))
 }
 if(q.kind==='decimal'&&s.includes('/'))return result(false,'The value is right. Divide to give your answer as a decimal.')
 return result(true)
}
export const fields=q=>q.fields||[q]
export function grade(q,values=[]){
 let checks=fields(q).map((f,i)=>check({...q,...f},values[i]))
 return {checks,marks:checks.filter(c=>c.ok).length*q.points/checks.length,ok:checks.every(c=>c.ok)}
}
