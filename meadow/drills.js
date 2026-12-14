import {gcd,rat} from './maths.js'
import {generate} from './content.js'

// Keep earlier attempts reproducible. Each new paper stores a compact set of
// per-question draws, so reviewing a result never needs a new random choice.
const original=generate(0)
function random(seed){
 let x=seed>>>0
 const int=(a,b)=>{x=(x+0x6d2b79f5)|0;let t=Math.imul(x^(x>>>15),1|x);t^=t+Math.imul(t^(t>>>7),61|t);return a+Math.floor(((t^(t>>>14))>>>0)/4294967296*(b-a+1))}
 const pick=(...xs)=>xs[int(0,xs.length-1)]
 return {int,pick}
}
const term=(n,v)=>n===1?v:n===-1?'-'+v:n+v
const sign=n=>n>0?' + '+n:n<0?' - '+(-n):''
const num=(p,expr,answer,steps,extra={})=>({p,expr,answer:String(answer),steps,...extra})
const alg=(p,expr,answer,steps,extra={})=>num(p,expr,answer,steps,{kind:'simplify',...extra})
const simple='Give your answer in simplest form. Use a mixed number if needed.'
const lcm=(a,b)=>a*b/gcd(a,b)
const one=(n,d)=>n+'/'+d
const asFrac=([n,d])=>rat(n,d)
function fractionOp(parts,ops,p=simple,extra={}){
 const display=parts.map(([n,d])=>n<d?one(n,d):rat(n,d))
 const expr=display.map((v,i)=>(i?' '+ops[i-1]+' ':'')+v).join('')
 let steps=[],n,d
 if(parts.some(([a,b])=>a>b&&a%b)){
   steps.push(['Count the pieces in each whole before combining.',parts.map(([a,b],i)=>a>b&&a%b?display[i]+' = '+one(a,b):'').filter(Boolean).join('     ')])
 }
 if(ops[0]==='×'){
   n=parts.reduce((m,[x])=>m*x,1);d=parts.reduce((m,[,y])=>m*y,1)
   steps.push(['Write whole numbers over 1 and multiply straight across.',parts.map(([a,b])=>one(a,b)).join(' × ')+' = '+one(n,d)])
 }else{
   d=parts.reduce((m,[,y])=>lcm(m,y),1)
   const tops=parts.map(([a,b])=>a*d/b)
   const combine=vs=>vs.map((v,i)=>(i?' '+ops[i-1]+' ':'')+v).join('')
   n=tops.reduce((sum,x,i)=>sum+(ops[i-1]==='-'?-x:x),0)
   if(parts.some(([,b])=>d!==b))steps.push(['Match the denominators. Scale each numerator by the same factor as its denominator.',combine(tops.map(t=>one(t,d)))])
   steps.push(['Keep the denominator and work with the numerators.',combine(tops)+' = '+n+'     giving '+one(n,d)])
 }
 if(gcd(n,d)>1)steps.push(['Divide the top and bottom by '+gcd(n,d)+'.',one(n,d)+' = '+rat(n,d,true)])
 if(n>d&&n%d)steps.push(['Take out complete groups. The remainder gives the extra fraction.',rat(n,d,true)+' = '+rat(n,d)])
 if(steps.length===1)steps.push(['There is no common factor left. Keep the fraction as it is.',rat(n,d)])
 if(ops[0]!=='×'&&parts.every(([n,d])=>n<d)&&!extra.hide)extra.diagram=['bars',...parts.map(([n,d],i)=>[ops[i-1]==='-'?-n:n,d])]
 return num(p,extra.hide?'':expr,rat(n,d),[...(extra.lead||[]),...steps],{kind:'fraction',...extra})
}
const routes=[
 [0,0,1,3,4,1,2,4,5,5],[0,0,1,2,3,4,5,3,6,6],[1,0,1,3,2,3,2,0,3,2],[0,1,0,2,1,3,3,2,3,3],
 [0,3,1,2,4,1,2,4,1,4],[0,1,1,2,3,4,5,6,5,6],[0,2,1,0,2,1,0,2,1,2],[0,1,2,3,2,4,3,4,5,5],
 [0,1,2,0,3,1,4,2,3,4],[0,0,1,0,1,2,2,1,2,2],[0,1,2,3,3,4,2,4,5,5],[2,0,3,1,4,5,6,4,5,6],
 Array(10).fill(0),[0,0,1,0,0,1,1,0,1,1],Array(10).fill(0),[0,0,1,0,0,1,0,1,0,1]
]
function make(id,draw){
 const level=draw%10+1
 const {int:r,pick}=random(draw)
 const x=pick('x','n','k','s','y','m','a'),y=pick('b','z','t','h')
 const a=r(2,8),b=r(2,9),c=r(2,5),d=r(2,6),e=r(1,6),g=r(2,5)
 const item=build()
 if(id===8&&item.diagram){
   const ds=item.diagram.slice(1)
   if(ds.reduce((k,[,d])=>lcm(k,d),1)>45||ds.every(([,d])=>d===ds[0][1])&&ds.reduce((k,[n])=>k+n,0)>ds[0][1])delete item.diagram
 }
 item.id=id;item.rank=level;item.example=routes[id-1][level-1]
 return item
 function build(){
 if(id===1){
   const simp=(expr,answer,steps)=>alg('Simplify the expression.',expr,answer,steps)
   switch(level){
    case 1:return simp(`${a}${x} + ${b}${x}`,term(a+b,x),[['Count copies of the same letter.',`${a} + ${b} = ${a+b}`],['Keep the letter and its power.',term(a+b,x)]])
    case 2:return simp(`${a+b}${x} - ${b}${x}`,term(a,x),[['Both terms count the same thing.',`(${a+b} - ${b})${x}`],['Subtract the coefficients.',term(a,x)]])
    case 3:return simp(`${a+c}${x} - ${c}${x} + ${x}`,term(a+1,x),[['A single letter has coefficient 1.',`(${a+c} - ${c} + 1)${x}`],['Add the last copy too.',term(a+1,x)]])
    case 4:return simp(`${a} × ${b}${x}`,term(a*b,x),[['Read the product as three factors.',`${a} × ${b} × ${x}`],['Multiply the numerical factors.',term(a*b,x)]])
    case 5:return simp(`${a}${x} × ${b}${y}`,term(a*b,x+y),[['Multiply the numbers, then both different letters.',`(${a} × ${b}) × ${x} × ${y}`],['Keep both letters.',term(a*b,x+y)]])
    case 6:return num('Which number belongs in the box?',`${a}${x} + □${x} - ${c}${x} = ${a+b}${x}`,b+c,[['Add back the copies removed.',`${a+b} + ${c} = ${a+b+c}`],['Subtract the copies already there.',`${a+b+c} - ${a} = ${b+c}`]])
    case 7:return simp(`${a+c}${x} + ${b}${y} - ${c}${x} + ${y}`,`${a}${x} + ${b+1}${y}`,[['Group each letter with its sign.',`(${a+c} - ${c})${x} + (${b} + 1)${y}`],['Collect the two groups.',`${a}${x} + ${b+1}${y}`]])
    case 8:return simp(`${a}${x} × ${c}${x} - ${a}${x}²`,term(a*(c-1),x+'²'),[['Multiplying two copies of a letter makes a square.',`${a*c}${x}² - ${a}${x}²`],['Subtract the matching squares.',term(a*(c-1),x+'²')]])
    case 9:return simp(`${a+c}${x}² + ${b}${x} - ${a}${x}² + ${d}${x} - ${e}`,`${c}${x}² + ${b+d}${x} - ${e}`,[['Keep powers separate.',`(${a+c} - ${a})${x}² + (${b} + ${d})${x} - ${e}`],['Keep the constant and its sign.',`${c}${x}² + ${b+d}${x} - ${e}`]])
    case 10:return simp(`${a}${x} × ${c}${x} - ${a}${x}² + ${d}${y} - ${b+d}${y} + ${g}${x}`,`${a*(c-1)}${x}² + ${g}${x} - ${b}${y}`,[['Multiply before collecting.',`${a*c}${x}² - ${a}${x}² = ${a*(c-1)}${x}²`],['Carry the negative sign with the larger coefficient.',`${d}${y} - ${b+d}${y} = -${b}${y}`],['Keep the single powers separate.',`${a*(c-1)}${x}² + ${g}${x} - ${b}${y}`]])
   }
 }
 if(id===2){
   const words=(p,ans,first,why,collect=false)=>alg(p,'',ans,[['Identify the starting quantity.',first],[why,ans]],{kind:collect?'simplify':'algebra',tip:why})
   const phrase='Write an expression for '
   const name=pick('Ava','Lina','Noor','Sam','Leo','Alex')
   switch(level){
    case 1:return words(phrase+`${a} more than ${x}.`,`${x} + ${a}`,x,'“More than” adds to the original amount.')
    case 2:return words(phrase+`${b} less than ${x}.`,`${x} - ${b}`,x,'Start with the letter and take away the number.')
    case 3:return words(phrase+`${a} times ${x}.`,term(a,x),`${a} × ${x}`,'Put the number in front of the letter.')
    case 4:return words(`Divide ${x} tickets equally among ${c} groups. How many does one group get?`,`${x}/${c}`,`${x} ÷ ${c}`,'Use a fraction bar for equal sharing.')
    case 5:return words(phrase+`${b} less than ${c} times ${x}.`,`${c}${x} - ${b}`,term(c,x),'Make the product first. Subtract from that product.')
    case 6:return words(`${name} has ${x} points and earns ${b} more. Each point is now worth ${c} tokens. Write an expression for the total tokens.`,`${c}(${x} + ${b})`,`${x} + ${b}`,'Multiply the whole new score, including the bonus.')
    case 7:return words(`${name} reads ${x} pages on Monday and ${a} fewer on Tuesday. Simplify the total pages read.`,`2${x} - ${a}`,`${x} + (${x} - ${a})`,'Both days contribute one copy of the original amount.',true)
    case 8:return words(`${name} earns ${c} euros per hour for ${x} hours and receives a €${a+b} tip. A bus ticket costs €${b}. Simplify the amount left.`,`${c}${x} + ${a}`,`${c}${x} + ${a+b} - ${b}`,'Subtract the ticket from the tip and keep the earnings.',true)
    case 9:return words(`One drink costs ${x} euros. A sandwich costs €${a} less than twice the drink price. Simplify the cost of ${c} drinks and a sandwich.`,`${c+2}${x} - ${a}`,`${c}${x} + (2${x} - ${a})`,'Combine the drink prices before subtracting the discount.',true)
    case 10:return words(`${name} buys ${c} sets. Each set has a notebook at ${x} euros and a pen costing €${b} less than the notebook. Delivery costs €${e}. Simplify the full price.`,`${2*c}${x}${sign(e-c*b)}`,`${c}(${x} + ${x} - ${b}) + ${e}`,'Multiply the cost of both items by the number of sets. Add delivery only once.',true)
   }
 }
 if(id===3){
  const use=(prompt,eq,sub,ans,unit,rule)=>num(prompt,eq,ans,[['Replace every letter with its value.',sub],[rule,`${sub} = ${ans} ${unit}`]],{unit,tip:rule})
  switch(level){
   case 1:return use(`A square has side s = ${a} cm. Find P.`,'P = 4s',`4 × ${a}`,4*a,'cm','Count all four sides.')
   case 2:return use(`A runner covers ${a*c} km in ${c} hours. Find the average speed.`,'s = d ÷ t',`${a*c} ÷ ${c}`,a,'km/h','Divide total distance by total time.')
   case 3:return use(`Find the force when m = ${a} kg and a = ${b} m/s².`,'F = ma',`${a} × ${b}`,a*b,'N','Two adjacent letters mean multiplication.')
   case 4:return use(`Find the area of a triangle with base b = ${2*a} cm and height h = ${b} cm.`,'A = bh ÷ 2',`${2*a} × ${b} ÷ 2`,a*b,'cm²','Multiply the base by the height and halve the product.')
   case 5:return use(`Find the rental cost for t = ${d} hours.` ,`C = ${a}t + ${b}`,`${a} × ${d} + ${b}`,a*d+b,'€','Multiply the hourly rate first, then add the fee.')
   case 6:return use(`A rectangle measures ${a+d}.5 cm by ${d} cm. Find its perimeter.`,'P = 2(l + w)',`2 × (${a+d}.5 + ${d})`,2*(a+2*d)+1,'cm','Add inside the brackets first.')
   case 7:return use(`Convert ${5*a}°C to degrees Fahrenheit.`,'F = 1.8C + 32',`1.8 × ${5*a} + 32`,9*a+32,'°F','Multiply by 1.8, then add 32.')
   case 8:return use(`A cyclist travels ${c*15} km in ${15*d} minutes. Use hours to find the speed.`,'s = d ÷ t',`${c*15} ÷ (${d*15} ÷ 60)`,60*c/d,'km/h','Convert minutes to hours by dividing by 60 first.')
   case 9:return use(`A box has a square base with side s = ${a}.5 cm. Its height is h = ${c} cm. Find the volume.`,'V = s²h',`${a}.5 × ${a}.5 × ${c}`,(a+.5)**2*c,'cm³','Square the side length first, then multiply by the height.')
   case 10:return use(`A courier charges €${a} per hour plus €${b} per stop. Use the formula to find the cost of a ${60*c+30} minute trip with ${d} stops.` ,`C = ${a}t + ${b}n, t in hours`,`${a} × ${c}.5 + ${b} × ${d}`,a*(c+.5)+b*d,'€','Divide the minutes by 60. Add the two products.')
  }
 }
 if(id===4){
  const sub=(letters,expr,line,ans,rule)=>num('Find the value when '+letters+'.',expr,ans,[['Substitute the numbers. Use brackets for negatives.',line],[rule,line+' = '+ans]],{tip:rule})
  const ab=`a = ${a}, b = -${b}`,abc=ab+`, c = ${c}`
  switch(level){
   case 1:return sub(`a = ${a}`,`a + ${b}`,`${a} + ${b}`,a+b,'Add the constant.')
   case 2:return sub(`a = ${a}`,`${c}a`,`${c} × ${a}`,c*a,'Multiply the coefficient by the value.')
   case 3:return sub(`a = ${a}, c = ${c}`,`${d}a + c`,`${d} × ${a} + ${c}`,d*a+c,'Multiply first, then add.')
   case 4:return sub(`a = ${a}`,`a² - ${c}`,`${a}² - ${c}`,a*a-c,'Square the number before subtracting.')
   case 5:return sub(ab,'ab',`${a} × (-${b})`,-a*b,'A positive times a negative is negative.')
   case 6:return sub(ab,`${c}(a + b)`,`${c} × (${a} - ${b})`,c*(a-b),'Do the bracket before multiplying.')
   case 7:return sub(ab,`${d}a - b`,`${d} × ${a} - (-${b})`,d*a+b,'Subtracting a negative adds its positive value.')
   case 8:return sub(abc,'b² + ac',`(-${b})² + ${a} × ${c}`,b*b+a*c,'Squaring a negative gives a positive. Add the product.')
   case 9:return sub(abc,'c(a - b) - a²',`${c} × (${a} + ${b}) - ${a}²`,c*(a+b)-a*a,'Remove the double negative and evaluate the square.')
   case 10:return sub(abc,`(a + b)² - ${d}bc`,`(${a} - ${b})² - ${d} × (-${b}) × ${c}`,(a-b)**2+d*b*c,'Square the whole bracket. Subtracting the negative product increases the result.')
  }
 }

 if(id===5){
  const form=(p,ans,why,line,prefix='C')=>alg(p+' Write a simplified formula for '+prefix+'.','',ans,[[why,line],['Collect matching terms and label the result.',prefix+' = '+ans]],{prefix,kind:'simplify',tip:why})
  switch(level){
   case 1:return form(`Each ticket costs €${a}. Buy n tickets.` ,a+'n','Multiply the price per ticket by the number of tickets.',a+' × n')
   case 2:{const k=pick(3,4,5,6,8,9);return form(`A regular polygon has ${k} sides of length ${x}. Find its perimeter.` ,term(k,x),'Every side has the same length.',k+' × '+x,'P')}
   case 3:return form(`A taxi charges €${b} to start and €${a} per kilometre for k kilometres.` ,`${a}k + ${b}`,'The starting fee is paid once.',`${b} + ${a} × k`)
   case 4:return num(`A bike costs €${b} to unlock and €${c} for each of ${a} hours. How much do you pay?`,'',b+a*c,[['Build a cost formula for h hours.',`C = ${b} + ${c}h`],['Replace h with the number of hours.',`${b} + ${c} × ${a} = ${b+a*c}`]],{unit:'€'})
   case 5:return form(`Adult tickets cost €${a+c} and junior tickets €${c}. Buy m adult and n junior tickets.` ,`${a+c}m + ${c}n`,'Multiply each price by the matching number of tickets.',`${a+c} × m + ${c} × n`)
   case 6:return form(`A shop charges €${a} for each of n items. Delivery is €${b+c} and you use a €${c} voucher.` ,`${a}n + ${b}`,'Only the item price repeats.',`${a}n + ${b+c} - ${c}`)
   case 7:return form(`A rectangle has length (x + ${a}) cm and width ${b} cm. Write its perimeter in terms of x.` ,`2x + ${2*(a+b)}`,'Count both copies of each side.',`2(x + ${a}) + 2 × ${b}`,'P')
   case 8:return form(`One pack contains ${a} cards. Another contains ${b} cards. You buy n of each pack and get ${c} extra cards. Find the total number of cards.` ,`${a+b}n + ${c}`,'Both types of pack repeat n times.',`${a}n + ${b}n + ${c}`,'T')
   case 9:return form(`A pass costs €${a*b+c} including the first ${b} visits. Each extra visit costs €${a}. Find the total for v visits when v ≥ ${b}.`,`${a}v + ${c}`,'Only the visits beyond the allowance cost extra.',`${a*b+c} + ${a}(v - ${b})`)
   case 10:return form(`A team buys ${c} kits at x euros each and ${d} kits at €${b} less each. Shipping is €${a}. Find the total cost.` ,`${c+d}x${sign(a-d*b)}`,'The discount applies to every cheaper kit. Shipping is charged once.',`${c}x + ${d}(x - ${b}) + ${a}`)
  }
 }
 if(id===6){
  const expand=(expr,work,ans)=>alg('Expand and simplify.',expr,ans,[['Multiply every term in each bracket by its outside factor.',work],['Keep each sign, then collect matching terms.',ans]],{tip:'Keep the sign of the outside factor. Multiply it by every term inside.'})
  switch(level){
   case 1:return expand(`${a}(${x} + ${b})`,`${a} × ${x} + ${a} × ${b}`,`${a}${x} + ${a*b}`)
   case 2:return expand(`${a}(${x} - ${b})`,`${a} × ${x} - ${a} × ${b}`,`${a}${x} - ${a*b}`)
   case 3:return expand(`${c}(${a}${x} + ${b})`,`${c} × ${a}${x} + ${c} × ${b}`,`${a*c}${x} + ${b*c}`)
   case 4:return expand(`-${a}(${x} - ${b})`,`(-${a}) × ${x} + (-${a}) × (-${b})`,`-${a}${x} + ${a*b}`)
   case 5:return expand(`${x}(${x} - ${a})`,`${x} × ${x} - ${a} × ${x}`,`${x}² - ${a}${x}`)
   case 6:return expand(`${c}${x}(${b}${x} + ${a})`,`${c} × ${b} × ${x}² + ${c} × ${a} × ${x}`,`${c*b}${x}² + ${c*a}${x}`)
   case 7:return expand(`${a}(${x} + ${b}) + ${c}(${x} - ${d})`,`${a}${x} + ${a*b} + ${c}${x} - ${c*d}`,`${a+c}${x}${sign(a*b-c*d)}`)
   case 8:return expand(`${c}(${a}${x} + ${b}) - ${a}(${x} - ${e})`,`${a*c}${x} + ${c*b} - ${a}${x} + ${a*e}`,`${a*(c-1)}${x} + ${c*b+a*e}`)
   case 9:return expand(`${a}${x}(${x} + ${b}) - ${c}(${x} - ${d})`,`${a}${x}² + ${a*b}${x} - ${c}${x} + ${c*d}`,`${a}${x}²${a*b===c?'':(a*b>c?' + ':' - ')+term(Math.abs(a*b-c),x)} + ${c*d}`)
   case 10:return expand(`${a}${x}(${c}${x} - ${b}) - ${a}(${x} - ${d}) + ${e}`,`${a*c}${x}² - ${a*b}${x} - ${a}${x} + ${a*d} + ${e}`,`${a*c}${x}² - ${a*(b+1)}${x} + ${a*d+e}`)
  }
 }
 if(id===7){
  const L=a+b,W=c,rect=(len,w)=>['box',len,w]
  const area='Multiply length by width for the number of square units.',edge='Add the lengths of all four sides.'
  const solve=(p,ans,l,w,work,why,unit)=>num(p,'',ans,[[why,work],['Write the result with its unit.',ans+' '+unit]],{unit,diagram:rect(l,w),tip:why})
  const form=(prefix,ans,l,w,line)=>alg(`Write a simplified formula for the ${prefix==='P'?'perimeter':'area'} in terms of x.`,'',ans,[[prefix==='P'?edge:area,line],['Expand and collect like terms.',prefix+' = '+ans]],{prefix,diagram:rect(l,w),tip:prefix==='P'?edge:area})
  switch(level){
   case 1:return solve('Find the area of this rectangle.',L*W,L,W,`${L} × ${W}`,area,'cm²')
   case 2:return solve('Find the perimeter of this rectangle.',2*(L+W),L,W,`2 × (${L} + ${W})`,edge,'cm')
   case 3:return solve(`The area is ${L*W} cm². Find the missing length.`,L,'?',W,`${L*W} ÷ ${W}`,'Divide the area by the known width.','cm')
   case 4:return form('A',`${W}x + ${a*W}`,`x + ${a}`,W,`${W}(x + ${a})`)
   case 5:return form('P',`2x + ${2*(b+W)}`,`x + ${b}`,W,`2(x + ${b}) + 2 × ${W}`)
   case 6:return solve(`Find the area when x = ${d}.`,W*(a*d+b),`${a}x + ${b}`,W,`${W} × (${a} × ${d} + ${b})`,'Substitute x into the entire length first.','cm²')
   case 7:return form('A',`${d*W}x - ${a*W}`,`${d}x - ${a}`,W,`${W}(${d}x - ${a})`)
   case 8:return form('P',`${2*(c+1)}x + ${2*(a+b)}`,`${c}x + ${a}`,`x + ${b}`,`2(${c}x + ${a}) + 2(x + ${b})`)
   case 9:return solve(`The perimeter is ${2*(L+W)} cm. Find the area.`,L*W,'?',W,`${2*(L+W)} ÷ 2 - ${W} = ${L}, then ${L} × ${W}`,'Half the perimeter gives one length plus one width. Find the length, then multiply.','cm²')
   case 10:return solve(`The area is ${(a*d+b)*W} cm². Find the value of x.`,d,`${a}x + ${b}`,W,`${(a*d+b)*W} ÷ ${W} = ${a*d+b}, then (${a*d+b} - ${b}) ÷ ${a}`,'Divide by the width to find the length. Undo the addition and then the multiplication.','')
  }
 }
 if(id===8){
   const den=r(6,14),n=r(1,den-3),m=r(1,den-n-1),k=r(3,9),f=r(1,k-1)
   const pair=(a,b,op='+')=>fractionOp([a,b],[op])
   switch(level){
    case 1:return pair([1,den],[n,den])
    case 2:return pair([n+m,den],[m,den],'-')
    case 3:return pair([1,2*k],[2*f-1,2*k])
    case 4:return pair([f,k],[1,2*k])
    case 5:return pair([f,k],[1,2*k],'-')
    case 6:return pair([1,pick(3,5,7)],[r(1,3),4])
    case 7:{let [p,q]=pick([3,4],[4,5],[5,6],[7,8],[2,3]);return pair([p,q],[1,pick(3,5,7,9)],'-')}
    case 8:return pair([k-1,k],[c-1,c])
    case 9:return fractionOp([[f,k],[1,2],[1,2*k]],['+','-'])
    case 10:{const [u,v,w]=pick([3,4,5],[5,6,4],[4,5,6],[3,7,4],[4,7,3]);return fractionOp([[u-1,u],[v-1,v],[r(1,w-1),w]],['+','-'])}
   }
 }
 if(id===9){
   const p=[r(1,9)*10,r(1,9)*10,r(1,9),pick(20,40,60,80,25,50,75),r(2,19)*5,r(1,24)*4,r(11,99),r(1,19)*5,r(1,24)*4,pick(12.5,37.5,62.5,87.5,6.25,18.75,31.25,56.25,68.75,93.75)][level-1]
   const v=rat(Math.round(p*100),10000),val=p/100
   const vars=[{name:'Fraction',answer:v,kind:'fraction'},{name:'Decimal',answer:String(val),kind:'decimal'},{name:'Percentage',answer:String(p),unit:'%'}]
   const given=[1,2,1,0,2,0,1,2,1,0][level-1],out=[2,1,2,1,0,2,0][level-1]
   const shown=[v,String(val),p+'%'],steps=[
     ['Divide the numerator by the denominator.',v+' = '+val],
     ['To convert a decimal to a percentage, multiply by 100.',val+' × 100 = '+p+'%'],
     ['Per cent means out of 100. Divide by 100 to get a decimal.',p+' ÷ 100 = '+val],
     ['Write the decimal as a fraction and simplify.',val+' = '+(Number.isInteger(p)?p+'/100':Math.round(p*100)+'/10000')+' = '+v]
   ]
   const pairs=[[1,2],[2,1],[1,2],[0,1],[2,3],[0,1],[3,1],[2,3],[3,1],[0,1]]
   const work=pairs[level-1].map(i=>steps[i])
   if(level<=7)return num(`Write ${shown[given]} as a ${['fraction in simplest form','decimal','percentage'][out]}.`,'',vars[out].answer,work,{...vars[out],tip:work[0][0],pct:p})
   return num('Complete both missing values. Simplify any fraction.','',shown.join(' = '),work,{pct:p,given,cells:vars,fields:vars.filter((_,i)=>i!==given),tip:work[0][0]})
 }


 if(id===10){
   const unit=level===4||level===6||level===8||level===9?'€':''
   const pct=[10,50,25,5,pick(20,30,40,60,70,80),15,pick(12,18,23,35,42),pick(10,15,20,25,30),pick(5,12,15,18,20),0][level-1]
   const total=[10*r(2,18),2*r(6,54),4*r(4,25),20*r(2,17),10*r(7,38),20*r(2,15),100*r(2,12),20*r(3,17),100*r(1,12)][level-1]
   if(level===10){
    const whole=pick(20,25,40,50,80,100),part=r(3,whole-3),rest=whole-part
    return num(`At a sports day, ${part} runners beat their best time and ${rest} did not. What percentage beat their best time?`,'',part*100/whole,[['Include both groups to get the total.',`${part} + ${rest} = ${whole}`],['The total number of runners goes on the bottom.',one(part,whole)],['Multiply the fraction by 100 to find the percentage.',`${part} ÷ ${whole} × 100 = ${part*100/whole}%`]],{unit:'%'})
   }
   const amount=total*pct/100,how=({10:10,50:2,25:4,5:20})[pct]
   const steps=how?[[`${pct}% is one part out of ${how} equal parts.`,pct+'% = 1/'+how],['Divide the total into those parts.',`${total} ÷ ${how} = ${amount}`]]:
     [['Per cent means out of 100.',`${pct}% = ${pct}/100`],['Multiply by the total.',`${total} × ${pct} ÷ 100 = ${amount}`]]
   if(level>=8){
    const up=level===9,price=up?total+amount:total-amount
    steps.push([up?'Add the increase to the original price.':'Subtract the saving from the original price.',`€${total} ${up?'+':'-'} €${amount} = €${price}`])
    return num(up?`A bike costs €${total}. Its price rises by ${pct}%. Find the new price.`:`A jacket is marked €${total}. A sale takes ${pct}% off. What do you pay?`,'',price,steps,{unit,tip:steps[2][0]})
   }
   return num(`Find ${pct}% of ${unit}${total}.`,'',amount,steps,{unit,diagram:['percent',pct,total]})
 }
 if(id===11){
   const k=r(3,10),m=r(2,9),s=k-1
   if(level<=3){
    const top=level===1?1:s,whole=k*m,unit=level===3?'kg':''
    return num(level===3?`A sack contains ${whole} kg of rice. How many kilograms is ${top}/${k} of it?`:'Find the value.',level===3?'':one(top,k)+(level===1?' × ':' of ')+whole,top*m,[['Divide by the bottom number to get one equal share.',`${whole} ÷ ${k} = ${m}`],['Multiply by the number of shares needed.',`${m} × ${top} = ${m*top}`]],{unit,diagram:['product',[[top,k],[whole,1]]]})
   }
   switch(level){
    case 4:return fractionOp([[1,k],[1,m]],['×'])
    case 5:return fractionOp([[s,k],[c-1,c]],['×'])
    case 6:return fractionOp([[k+1,1],[s,k]],['×'])
    case 7:return fractionOp([[s,k],[k,k+c]],['×'])
    case 8:return fractionOp([[m,c*m+1],[c*m+1,(c+1)*m+1]],['×'])
    case 9:return fractionOp([[c-1,c],[k-1,k],[d-1,d]],['×','×'])
    case 10:return fractionOp([[s,k],[2*k,2*k+1],[2*k+1,k+2]],['×','×'])
   }
 }
 if(id===12){
   const k=r(3,10),w=r(1,7)
   if(level<=4){
    const mix=level%2===0,n=w*k+(level<=2?1:k-1),mul=level===4?c:1
    return mix?num('Write this as a mixed number in simplest form.',one(n*mul,k*mul),rat(n,k),
    [['Divide to count whole groups.',`${n*mul} ÷ ${k*mul} = ${w} remainder ${n*mul-w*k*mul}`],['Place the remainder over the denominator and simplify.',`${w} ${one((n-w*k)*mul,k*mul)} = ${rat(n,k)}`]],{kind:'mixed'}):
    num('Write this as an improper fraction in simplest form.',rat(n,k),one(n,k),[['Count the pieces in all the wholes.',`${w} × ${k} = ${w*k}`],['Add the remaining pieces. Keep the denominator.',`(${w*k} + ${n-w*k}) ÷ ${k} = ${one(n,k)}`]],{kind:'improper'})
   }
   switch(level){
    case 5:return fractionOp([[a*k+1,k],[b*k+1,k]],['+'])
    case 6:return fractionOp([[a*k+k-1,k],[2*c+1,2]],['+'])
    case 7:return fractionOp([[(a+c)*k+k-1,k],[2*a+1,2]],['-'])
    case 8:return fractionOp([[(a+c)*k+1,k],[a*(k+1)+k,k+1]],['-'])
    case 9:return fractionOp([[2*a+1,2],[c*k+k-1,k]],['×'])
    case 10:return fractionOp([[(a+c)*k+1,k],[2*b+1,2],[3*c+2,3]],['+','-'])
   }
 }
 if(id===13){
   const den=pick(3,5,7),k=r(3,9)
   const person=pick('Maya','Luca','Zoe','Amir','Nina'),verb=pick('walks','cycles','runs')
   let A=[a,1],B=[b,1],C=[c*den+1,den],target='How far is that altogether?',parts,ops
   switch(level){
    case 1: B=[c-1,c];break
    case 2: A=[1,k];B=[k-2,k];break
    case 3: A=[a*k+1,k];B=[1,k];break
    case 4: A=[a*k+1,k];B=[b*k+k-1,k];break
    case 5: A=[2*a+1,2];B=[4*c+1,4];break
    case 6: A=[a*den+1,den];B=[2*b+1,2];break
    case 7: A=[a*den+den-1,den];B=[4*c+3,4];break
    case 8: A=[a*den+1,den];B=[4*c+3,4];parts=[A,B,A,B];target='The return trip follows the same route. How far is the round trip?';break
    case 9: A=[2*a+1,2];B=[4*b+3,4];parts=[A,B,C];target=`The final stretch is ${asFrac(C)} km. Find the total distance.`;break
    case 10: A=[a*den+den-1,den];B=[4*b+3,4];parts=[A,B,[a+b-c+2,1]];target=`Yesterday’s total was ${a+b-c+2} km. How much farther is today’s route?`;ops=['+','-'];break
   }
   parts??=[A,B];ops??=Array(parts.length-1).fill('+')
   const line=parts.map((v,i)=>(i?' '+ops[i-1]+' ':'')+asFrac(v)).join('')
   const routes=[
    `${person} ${verb} ${asFrac(A)} km to the park, then ${asFrac(B)} km to the lake.`,
    `A swimming relay has two legs of ${asFrac(A)} km and ${asFrac(B)} km.`,
    `The bus travels ${asFrac(A)} km, stops, then travels another ${asFrac(B)} km.`,
    `A race has two sections measuring ${asFrac(A)} km and ${asFrac(B)} km.`,
    `On Monday, ${person} ${verb} ${asFrac(A)} km and on Tuesday ${asFrac(B)} km.`,
    `A group hikes ${asFrac(A)} km before lunch and ${asFrac(B)} km afterwards.`,
    `The red trail is ${asFrac(A)} km and the blue trail is ${asFrac(B)} km. ${person} completes both.`
   ]
   const prompt=routes[level-1]||routes[0]
   return fractionOp(parts,ops,`${prompt} ${target} ${simple}`,{unit:'km',hide:true,diagram:['route',parts.map(asFrac),ops],lead:[[level===10?'Add both legs, then subtract yesterday’s distance.':level===8?'Count both legs twice.':'Add the distances.',line]]})
 }


 if(id===14){
   const k=r(3,9),top=k-1,n=a+1
   const batch=pick('bread','muffins','biscuits','pancakes'),ingredient=pick('flour','oat flour','sugar')
   let N=top,D=k,count=n,stock,other
   switch(level){
    case 1:N=1;count=2;break
    case 2:N=1;count=k*c;break
    case 3:count=k*d;break
    case 4:count=k+1;break
    case 5:N=k+1;count=c;break
    case 6:count=1;stock=[a,1];break
    case 7:stock=[n+e,1];break
    case 8:stock=[2*n+1,2];break
    case 9:N=k+1;stock=[(2*n+e)*3+1,3];break
    case 10:other=[c*(d-1),d];stock=[(n+c)*2+1,2];break
   }
   let p=`One batch of ${batch} needs ${rat(N,D)} kg of ${ingredient}. `
   if(level===2)return num(p+`How many batches can you make with ${c} kg?`,'',count,[['Find the number of equal portions in 1 kg.',`1 ÷ (1/${k}) = ${k}`],['Multiply by the number of kilograms.',`${c} × ${k} = ${count}`]])
   if(level===3)p+=`The bakery makes ${k} batches every day for ${d} days. `
   const batches=count===1?'one batch':count+' batches'
   if(!stock)return fractionOp([[N,D],[count,1]],['×'],p+(level===3?`How much ${ingredient} does it use in all? `:`How much ${ingredient} do you need for ${batches}? `)+simple,{unit:'kg',hide:true,lead:[...(level===3?[['Find the total number of batches.',`${k} × ${d} = ${count}`]]:[]),['Multiply the amount per batch by the batch count.',`${rat(N,D)} × ${count}`]]})
   p+=`You start with ${asFrac(stock)} kg and make ${batches}. `
   const lead=[['Work out how much the recipe uses.',`${rat(N,D)} × ${count} = ${rat(N*count,D)}`]]
   if(other){
    p+=`You also make ${c} cakes using ${d-1}/${d} kg each. `
    lead.push(['Find the extra amount used for cakes.',`${c} × ${d-1}/${d} = ${asFrac(other)}`])
   }
   const used=[[N*count,D],...(other?[other]:[])]
   lead.push(['Subtract everything used from the starting amount.',[stock,...used].map(asFrac).join(' - ')])
   return fractionOp([stock,...used],used.map(()=>'-'),p+'How much is left? '+simple,{unit:'kg',hide:true,lead})
 }
 if(id===15){
   const [type,X,Y,Z]=pick(['shirts','blue','red','white'],['tickets','sold online','sold at the door','unsold'],['books','novels','comics','poetry books'],['badges','gold','silver','bronze'])
   const [m,n,p]=[[1,c,0],[1,d,0],[1,4,0],[1,5,20],[1,4,30],[2,5,25],[1,3,20],[2,7,35],[3,8,25],[2,5,30]][level-1]
   const sequential=level>=9,den2=100/gcd(p,100)
   const total=(sequential?n*den2:lcm(n,den2))*r(3,level<=3?18:11)
   const first=total*m/n,base=sequential?total-first:total,second=base*p/100
   const steps=[['Divide into equal groups, then take the number of groups shown.',`${total} ÷ ${n} × ${m} = ${first}`]]
   let desc=`${m}/${n} of them are ${X}. `
   if(level===1){desc=`${total-first} of them are ${X}. `;steps[0]=['Identify the known group.',String(total-first)]}
   if(level===3){
     desc=`25% of them are ${X}. `
     steps[0]=['A quarter of the total is 25%.',`${total} ÷ 4 = ${first}`]
   }
   const known=level===1?total-first:first
   if(p){
    desc+=`${p}% of ${sequential?'the remaining':'all the'} ${type} are ${Y}. `
    if(sequential)steps.push(['Find how many remain after the first group.',`${total} - ${first} = ${base}`])
    steps.push([sequential?'The percentage applies only to the remainder.':'Use the original total again for the percentage.',`${base} × ${p} ÷ 100 = ${second}`])
   }
   const ans=total-known-second
   if(level===5){
    const left=ans*100/total
    return num(`There are ${total} ${type}. ${desc}The rest are ${Z}. What percentage are ${Z}?`,'',left,[['Express both known groups as percentages.',`${m}/${n} = ${m*100/n}%`],['Take both shares out of 100%.',`100% - ${m*100/n}% - ${p}% = ${left}%`]],{unit:'%'})
   }
   if(level===7){
    return num(`There are ${total} ${type}. ${m}/${n} of them are ${X}, ${second} are ${Y} and the rest are ${Z}. How many are ${Z}?`,'',ans,[steps[0],['Remove both known groups.',`${total} - ${known} - ${second} = ${ans}`]])
   }
   steps.push(['Subtract the known groups from the total.',`${total} - ${known}${p?' - '+second:''} = ${ans}`])
   if(level===10){
    const remove=r(1,Math.floor(ans/2))
    return num(`There are ${total} ${type}. ${desc}The rest are ${Z}. If ${remove} of that last group are set aside, how many are left in that group?`,'',ans-remove,[...steps,['Only the last group changes.',`${ans} - ${remove} = ${ans-remove}`]],{tip:'Find the second share from the remainder, then set aside the final amount.'})
   }
   return num(`There are ${total} ${type}. ${desc}The rest are ${Z}. How many are ${Z}?`,'',ans,steps,{diagram:['shares',total,[[X,known],...(second?[[Y,second]]:[]),[Z,ans]]],tip:sequential?'Take the percentage of what remains after removing the first group.':p?'Both groups are measured against the full total.':'Subtract the known group to find what is left.'})
 }
 if(id===16){
   const L=a+c+2,R=L+1,B=L+2,P=L+R+B
   const tri=(sides,p,ans,steps,extra={})=>num(p,'',ans,steps,{unit:'cm',diagram:['triangle',...sides],...extra})
   const sum='Add all three sides exactly once.'
   if(level===1)return tri([L,L,L],'Find the perimeter of this equilateral triangle.',3*L,[['All three sides have equal length.',`${L} + ${L} + ${L}`],['Multiply by three.',`3 × ${L} = ${3*L} cm`]])
   if(level===2)return tri([L,R,B],'Find the perimeter.',P,[[sum,`${L} + ${R} + ${B}`],['Combine the lengths.',`${L+R} + ${B} = ${P} cm`]])
   if(level===3)return tri([L,R,'?'],`The perimeter is ${P} cm. Find the missing length.`,B,[['Add the two known sides.',`${L} + ${R} = ${L+R}`],['Subtract their sum from the perimeter.',`${P} - ${L+R} = ${B} cm`]])
   if(level===4)return tri(['?','?',B],`The two sloping sides are equal. The perimeter is ${2*L+B} cm. Find one sloping side.`,L,[['Subtract the base first.',`${2*L+B} - ${B} = ${2*L}`],['Share the remaining length equally.',`${2*L} ÷ 2 = ${L} cm`]])
   let left='x',right='x',base=a,coef=2,fixed=a
   if(level===6){right='x + '+b;fixed=a+b}
   if(level===7){left='x + '+a;right='x + '+b;base='x';coef=3;fixed=a+b}
   if(level>=8){left=c+'x + '+a;right=c+'x - '+d;base='2x + '+b;coef=2*c+2;fixed=a+b-d}
   const sides=[left,right,base],expr=term(coef,'x')+sign(fixed),val=a+b+d,ans=coef*val+fixed
   const steps=[[sum,sides.map(s=>'('+s+')').join(' + ')],['Collect the x terms, then the constants.',`P = ${expr}`]]
   if([5,7,8].includes(level))return tri(sides,'Write a simplified expression for the perimeter.',expr,steps,{prefix:'P',kind:'simplify',unit:'',tip:'Add the coefficients separately from the numbers without x.'})
   if(level===10)return tri(sides,`The perimeter is ${ans} cm. Find x.`,val,[...steps,['Undo the constant term.',`${coef}x = ${ans}${sign(-fixed)} = ${coef*val}`],['Divide by the coefficient of x.',`x = ${coef*val} ÷ ${coef} = ${val}`]],{unit:''})
   return tri(sides,`Find the perimeter when x = ${val}.`,ans,[...steps,['Replace x and multiply before adding.',`${coef} × ${val}${sign(fixed)} = ${ans} cm`]])
 }
 }
}

// Each column is a separate skill slot. Indices are zero-based difficulty ranks.
// A full mock samples several approaches while keeping the paper's mark scheme.
const slots=[
 [[0,1],[2,5],[6],[3,4],[7],[8,9]],
 [[0,1],[2],[3],[4],[5],[6,7],[8,9]],
 [[1,2],[0,3],[4,5,6],[7,8,9]],
 [[0,1,2],[3,4],[5,6],[7,8,9]],
 [[0,1],[2,5],[3],[4,7],[6,8,9]],
 [[0,1],[2],[3],[4],[5],[6,7],[8,9]],
 [[3,6],[5],[4,7]],
 [[0,2],[1],[3,4],[5],[6,7],[8,9]],
 [[0,2],[1,4],[3,5,6],[7],[8,9]],
 [[0,1,2,4],[3,5,6,7,8],[9]],
 [[0,1],[2],[5],[3,4],[6,7],[8,9]],
 [[1],[3],[0],[2],[4,5],[6,7],[8,9]],
 [[4,5,6,7,8,9]],[[2,3,4],[6,7,8,9]],[[3,4,5,6,7,8,9]],[[4,6,7],[5,8]]
]
export function materialize(s){
 if(!s.draws)return generate(s.seed)
 return original.map((t,i)=>({...t,marks:s.topic?(s.draws[i]?.length||0):t.marks,items:(s.draws[i]||[]).map((draw,j)=>{
   const q=make(t.id,draw)
   return {...q,number:j+1,key:t.id+':'+j,part:s.topic?String(j+1):t.items[j].part,points:s.topic?1:t.items[j].points,practice:!!s.topic}
 })}))
}
export const fingerprint=q=>JSON.stringify(q.rank&&[13,14,15].includes(q.id)?
  [q.id,q.rank,q.p.match(/[0-9/]+/g)]:
  [q.p,q.expr||'',q.diagram,q.cells?.[q.given]?.answer])
// Four ascending exercises per stage. Rotate the extra skill in the two shorter stages.
function sheetRanks(pick){
 return [0,1,2,pick(0,1,2),3,4,5,6,7,8,9,pick(7,8,9)].sort((a,b)=>a-b)
}
export function createSet(seed,topic,recent=[],count=10,ranks=null){
 const {int,pick}=random(seed),seen=new Set(),earlier=new Set()
 const papers=recent.filter(s=>s&&s.topic===topic&&!s.keys).slice(0,3)
 for(const [i,data] of [original,...papers.map(materialize)].entries()){
   for(const t of data)for(const q of t.items)(i===1?seen:earlier).add(fingerprint(q))
 }
 return original.map(({id},i)=>{
   if(topic&&id!==topic)return null
   const pctUsed=new Set()
   const levels=ranks||(count===12?sheetRanks(pick):Array.from({length:count},(_,i)=>i))
   const groups=topic?levels.map(rank=>[rank]):slots[i]
   return groups.map((choices,j)=>{
    const prior=papers[0]?.draws?.[i]?.[j]%10
    const options=choices.length>1?choices.filter(v=>v!==prior):choices
    for(let attempt=0;attempt<400;attempt++){
     const index=pick(...(attempt<100?options:choices))
     const draw=int(1,400000000)*10+index
     const item=make(id,draw),key=fingerprint(item)
     if(id===9&&pctUsed.has(item.pct)&&attempt<150)continue
     if(seen.has(key)||attempt<200&&earlier.has(key))continue
     pctUsed.add(item.pct)
     seen.add(key)
     return draw
    }
    // Exhaustive fallback for a short random cycle or a very small number pool.
    for(let n=1;n<=100000;n++)for(const index of choices){
      const draw=n*10+index,key=fingerprint(make(id,draw))
      if(!seen.has(key)){seen.add(key);return draw}
    }
    throw Error('Unable to find a new example')
   })
 })
}

