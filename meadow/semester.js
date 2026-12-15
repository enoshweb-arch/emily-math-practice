// Semester A. Draws and ordering are part of the printed-code format.
import {gcd,rat} from './maths.js?v=8'
import {materialize as earlier} from './drills.js?v=6'
const S='Statistics',N='Number',G='Graphs',A='Algebra',F='Fractions'
export const topics=[
 [S,'Statistics vocabulary','Which word describes the job?','Mode means most common. Median means middle in order. Mean shares the total equally. Range measures the gap from smallest to largest.'],
 [S,'Mean, median, mode & range','Four ways to describe one set of data.','Keep every value, including repeats. Sort to find the middle, count repeats to find the mode, and divide the sum by the count for the mean.'],
 [N,'Highest common factor','What is the biggest equal group that fits both numbers?','Break each number into primes. Pair the factors they share, then multiply one from each pair. A factor divides without a remainder.'],
 [N,'Lowest common multiple','When do two repeating patterns first meet?','Build the smallest number containing all the prime factors each number needs. Use the larger count of each prime, counting shared copies only once.'],
 [S,'Two-way tables','Read across rows and down columns.','Find a row or column with just one gap. Subtract the known entries from its total. Finish by checking the grand total in both directions.'],
 [S,'Finding the middle & spread','Find the mode, median and range in lists of word lengths.','Sorting changes the order, never the number of entries. With an even count, average the two middle entries. Range is largest minus smallest.'],
 [G,'Dual bar charts','Two bars side by side let you compare groups.','Complete the table first. Use one scale. Draw both bars from zero and label each pair. Include a key for the two groups.'],
 [G,'Composite bar charts','Two groups share one stacked bar.','The bottom section starts at zero. The top section starts where the first ends. The height of the whole bar is the sum of both groups.'],
 [G,'Reading a double bar chart','Compare a day, fill a gap and balance two totals.','Read the key first. To catch up over a week, total each person’s distances separately, then find the difference between the two totals.'],
 [G,'Line graphs','Show how a value changes over time.','Use equal steps on each axis. Plot each day above its label, then join neighbouring points in time order. Look for the highest point before adding totals.'],
 [N,'Estimating square roots','Place the root between two whole numbers.','Find the perfect squares either side. To round to one decimal place, check nearby tenths by squaring them.'],
 [A,'Simplifying expressions','Collect, multiply or divide algebraic terms.','For addition, match the letters and powers exactly. For multiplication, multiply the coefficients and add powers of the same letter.'],
 [A,'Substitution','Replace letters with values before calculating.','Write each number in brackets, then use powers before products and sums. A number next to a letter means multiply.'],
 [A,'Using a formula','Follow a formula one operation at a time.','Replace every letter. Work inside the brackets first. A fraction bar divides the entire numerator by the denominator.'],
 [F,'Simplifying fractions','Change the size of the pieces without changing the amount.','Divide the top and bottom by their highest common factor. Reducing only one number changes the value.'],
 [F,'Adding & subtracting fractions','Make the pieces the same size before counting.','Find a common denominator and scale both parts of each fraction. Add or subtract the numerators. Simplify the result.'],
 [F,'Improper to mixed','Count complete wholes, then the leftover pieces.','Divide the numerator by the denominator. The quotient is the whole part. Put the remainder over the original denominator and simplify.'],
 [F,'Mixed to improper','Count all the pieces in a single fraction.','Multiply the whole number by the denominator. Add the extra pieces to find the new numerator. Keep the denominator.'],
 [F,'Multiplying fractions','Find part of another amount.','Turn mixed numbers into improper fractions. Cancel shared factors between any top and bottom before multiplying across.'],
 [F,'Fractions, percentages & decimals','Write one quantity in three forms.','Divide the top by the bottom to get a decimal. Multiply by 100 for a percentage. A percentage can be greater than 100.'],
 [N,'Fractions & percentages of amounts','Find a share of a distance, a day, a price or a volume.','One equal part is the total divided by the denominator. Multiply that part by the numerator. For percentages use 100 as the denominator.'],
 [A,'Expanding brackets','Share the factor outside with every term inside.','Keep the sign with the factor. Multiply every term, including constants, and collect like terms at the end.'],
 [F,'Lengths & mixed numbers','Find how much material is left after cutting.','Convert both lengths to the same units. Match the denominators and exchange one whole for smaller pieces if needed.'],
 [F,'A fraction of a fraction','Find the part that belongs to both groups.','The second fraction is a share of the first group. Multiply the two fractions to express that share of the whole.'],
 [F,'Class fractions','Use one group to work out the rest of the class.','Split the class into equal groups. Count the groups you need and subtract from the total to find the remaining pupils.'],
 [S,'Mean from a frequency table','How much would each bag hold if we shared everything equally?','Frequency tells you how many times a value appears. Multiply each value by its frequency and add the results. Divide by the total frequency, counting every bag.']
].map(([category,title,intro,rule],i)=>({id:i+1,category,title,intro,rule}))
export const groups=[[1,2],[3,4],[5,6],[7],[8],[9],[10],[11,12],[13,14],[15,16],[17,18],[19,20],[21,22],[23,24,25],[26]]
// Each row gives the ordered difficulty slots and mark weight per part.
const spec=[
 [[9],4],[[9],4],[[4,2],1],[[9,5],1],[[9],4],[[9],3],[[8],4],[[9],4],[[9],3],[[9],4],
 [[4,7,9],1],[[1,2,4,9,6,5,7,8],1],[[2,3,5,7],1],[[5],2],[[1,3,4,7,9],1],
 [[0,2,1,3,5,4,8,9],1],[[0,2,4,7],1],[[0,2,5,7],1],[[2,3,5,7,9],1],[[0,3,2,5,6,9],1],
 [[2,3,6,8],1],[[0,1,2,3,4,5,6],1],[[7],2],[[6],2],[[5],2],[[8],3]
]
// Codes starting 08 identify 14-page mocks. Keep their question order and marks.
export const isEarlierMock=s=>!s.topic&&s.draws.length===25
export const pagesFor=s=>isEarlierMock(s)?groups.slice(0,14):groups
function pointsFor(s,i){
 if(s.topic)return 1
 return spec[i][1]-(!isEarlierMock(s)&&[5,10,14].includes(i+1)?1:0)
}
export const counts=spec.map(([r])=>r.length)
const alphabet='abcdefghijklmnop'
export function random(seed){
 let x=seed>>>0
 const r=(a,b)=>{x=(x+0x6d2b79f5)|0;let t=Math.imul(x^(x>>>15),1|x);t^=t+Math.imul(t^(t>>>7),61|t);return a+Math.floor(((t^(t>>>14))>>>0)/4294967296*(b-a+1))}
 const pick=(...xs)=>xs[r(0,xs.length-1)]
 const shuffle=xs=>{let a=xs.slice();for(let i=a.length-1;i>0;i--){let j=r(0,i);[a[i],a[j]]=[a[j],a[i]]}return a}
 return {r,pick,shuffle}
}
const add=a=>a.reduce((s,n)=>s+n,0)
const signed=n=>n<0?' - '+(-n):n>0?' + '+n:''
const num=(p,expr,answer,steps,extra={})=>({p,expr,answer:String(answer),steps,...extra})
const multi=(p,expr,fields,steps,extra={})=>num(p,expr,fields.map(f=>f.name+' = '+f.answer+(f.unit?' '+f.unit:'')).join(' · '),steps,{fields,...extra})
const field=(name,answer,kind='',unit='')=>({name,answer:String(answer),kind,unit})
const factorise=n=>{let out=[];for(let i=2;i<=n;i++)while(n%i===0){out.push(i);n/=i}return out}
const words=['Mode','Range','Mean','Median']
const definitions=[
 ['The value that appears most often','The most frequent value','The value with the highest frequency'],
 ['The largest value minus the smallest','The gap between the two extreme values','The difference between maximum and minimum'],
 ['The sum divided by the number of values','The amount each would get if shared equally','The average found by adding and dividing by the count'],
 ['The centre of the ordered data','The middle value, or the mean of the middle pair, after sorting','The centre found after putting the values in order']
]
const vocabRules=['Count how often each value occurs.','Subtract the smallest from the largest.','Add the values and divide by the count.','Sort before choosing the middle.']
function make(id,draw,book=false){
 const {r,pick,shuffle}=random(draw),L=draw%10+1,hard=L>=8,mid=L>=4
 const a=r(2,9),b=r(2,8),c=r(2,5),d=r(2,6),x=pick('x','a','t','y','m','k')
 const frac=(p,expr,top,bottom,steps,extra={})=>{
  const result=rat(top,bottom)
  return num(p,expr,result,[...steps,[gcd(top,bottom)>1?'Divide both parts by '+gcd(top,bottom)+' and take out any wholes.':'Keep the fraction in simplest form and take out any wholes.',top+'/'+bottom+' = '+result]],{kind:'fraction',...extra})
 }
 const data=build()
 return {...data,id,rank:L,semester:true,example:hard?2:mid?1:0}
 function build(){
 if(id===1){
  const n=hard?4:mid?3:2,order=book?[0,1,2,3]:shuffle([0,1,2,3]).slice(0,n),options=book?[2,0,1,3]:shuffle(order)
  const defs=options.map(i=>pick(...definitions[i]))
  const fs=order.map(i=>field(words[i],alphabet[options.indexOf(i)],'letter'))
  return multi('Match each word to a definition. Write the letter for each word.','',fs,order.map((i,j)=>[vocabRules[i],words[i]+' → '+fs[j].answer]),{match:{names:order.map(i=>words[i]),defs}})
 }
 if(id===2||id===6){
  const n=hard?10:mid?8:5,base=id===2?r(34,65):r(1,4)
  const arr=shuffle(Array.from({length:id===2?39:10},(_,i)=>base+i)).slice(0,n-1)
  const mode=book?(id===2?65:3):pick(...arr);arr.push(mode)
  const xs=book?(id===2?[60,65,65,70,73,88,90,58,55,66]:[3,4,5,6,2,4,3,7,3,6]):shuffle(arr),ordered=xs.slice().sort((m,n)=>m-n),sum=add(xs),lo=ordered[0],hi=ordered[n-1]
  const j=Math.floor(n/2),med=n%2?ordered[j]:(ordered[j-1]+ordered[j])/2
  const names=['Mode','Range','Median','Mean'],vals=[mode,hi-lo,med,sum/n]
  const asks=hard?(id===2?[2,1,0,3]:[0,2,1]):mid?(L<=5?[0,1]:[2,id===2&&L===7?3:1]):[L-1]
  const tips=[['Count the copies of each value. The highest count wins.',mode+' occurs '+xs.filter(v=>v===mode).length+' times'],['Use the largest and smallest values, in that order.',hi+' - '+lo+' = '+(hi-lo)],['Read the middle after sorting. With an even count, average the pair.',n%2?'Middle = '+med:'('+ordered[j-1]+' + '+ordered[j]+') ÷ 2 = '+med],['Add all the values, including repeats, then share equally.',sum+' ÷ '+n+' = '+sum/n]]
  const noun=id===2?'weights in kg':'word lengths in letters'
  return multi('Here are '+n+' '+noun+'. Find the '+asks.map(i=>names[i].toLowerCase()).join(', ')+'.',xs.join(', '),asks.map(i=>field(names[i],vals[i])),[['Put the values in order. Keep every repeat.',ordered.join(', ')],...asks.map(i=>tips[i])],{stats:{ordered,mode,asks}})
 }
 if(id===3||id===4){
  const h=hard?r(5,15):mid?r(2,9):r(2,6)
  const m=hard?pick(4,5,6,7,8,9,10):mid?r(2,5):L===1?1:r(1,3)
  let n=m+r(1,mid?6:3)
  while(gcd(m,n)!==1)n++
  const u=book?(id===3?20:56):h*m,v=book?(id===3?36:98):h*n,g=gcd(u,v),small=id===3,ans=small?g:u*v/g
  const left=factorise(u),right=factorise(v),common=factorise(g)
  const name=small?'HCF':'LCM'
  return num('Find the '+name+' of these numbers.',u+' and '+v,ans,[
   ['Break both numbers into prime factors.',u+' = '+left.join(' × ')+'     '+v+' = '+right.join(' × ')],
   ['Match each shared prime once. Their product is the HCF.',common.join(' × ')+' = '+g],
   small?['Check that both divisions give whole numbers.',u+' ÷ '+g+' = '+(u/g)+'     '+v+' ÷ '+g+' = '+(v/g)]:['Multiply the numbers and divide out the shared part once.',u+' × '+v+' ÷ '+g+' = '+ans]
  ],{factors:{left,right,common,small},tip:small?'Look for the largest number that divides both values.':'Look for the first positive multiple shared by both lists.'})
 }

 if(id===5||id===7||id===8){
  const grid=id===5,cols=grid&&mid?3:2
  const labels=book&&!grid?(id===7?['London','York']:['Drama','Music']):grid?['Year 9','Year 10','Year 11'].slice(0,cols):pick(['London','York'],['Drama','Music'],['Tennis','Football'],['Art','Dance'],['Paris','Rome'])
  const boys=book?({5:[149,133,125],7:[23,14],8:[13,17]})[id]:labels.map(()=>r(grid&&hard?67:3,grid&&hard?169:mid?24:11))
  const girls=book?({5:[154,123,147],7:[19,24],8:[19,21]})[id]:labels.map(()=>r(grid&&hard?72:3,grid&&hard?157:mid?24:11))
  const rows=['Boys','Girls','Total'],head=[...labels,'Total']
  const all=[boys,girls,boys.map((v,i)=>v+girls[i])].map(row=>[...row,add(row)])
  const last=cols,top=all[2][last]
  const steps=[],missing=[],fields=[]
  let p
  if(grid){
   const order=mid?[[0,1],[0,0],[1,0],[2,2],[1,2],[1,3],[2,3]]:[[0,0],[1,1],[2,0]]
   const gaps=order.slice(0,hard?L-3:mid?L-1:1+Math.floor(L/2))
   // Work backwards from a complete table. Only remove cells that can be recovered uniquely.
   const holes=new Set()
   const lines=[...rows.map((_,i)=>head.map((_,j)=>[i,j])),...head.map((_,j)=>rows.map((_,i)=>[i,j]))]
   const solve=want=>{
    const temp=new Set(want),seq=[]
    while(temp.size){
     const line=lines.find(line=>line.filter(z=>temp.has(z.join())).length===1)
     if(!line)return null
     const cell=line.find(z=>temp.has(z.join()))
     const values=line.filter(z=>!temp.has(z.join())).map(([i,j])=>all[i][j])
     const total=cell===line.at(-1),[i,j]=cell
     const calc=total?values.join(' + '):values.slice().reverse().join(' - ')
     seq.push([rows[i]+' · '+head[j]+(total?'. Add the entries.':'. Subtract from the total.'),calc+' = '+all[i][j]])
     temp.delete(cell.join())
    }
    return seq
   }
   for(const pair of [...gaps,...shuffle(lines.slice(0,3).flat())]){
    if(holes.size>=gaps.length)break
    let trial=new Set([...holes,pair.join()])
    if(solve(trial))holes.add(pair.join())
   }
   for(const cell of [...holes].sort())missing.push(cell.split(',').map(Number))
   steps.push(...solve(holes),['Check both directions.',all[0][last]+' + '+all[1][last]+' = '+top])
   p='Complete the two-way table. Each total must work across and down.'
  }else{
   const kind=id===7?'dual':'composite',first=labels[0],second=labels[1]
   if(!mid){
    p='Use the table to draw a '+kind+' bar chart on paper. Find the missing total.'
    missing.push([L%2,2])
    steps.push(['Add across the row.',all[L%2].slice(0,2).join(' + ')+' = '+all[L%2][2]])
   }else if(!hard){
    p='Complete the table and draw a '+kind+' bar chart on paper.'
    missing.push([0,2],[1,1],[1,2],[2,0])
    steps.push(['Use the second column total to find the missing group.',all[2][1]+' - '+boys[1]+' = '+girls[1]],['Add across each row and down the first column.',boys.join(' + ')+' = '+add(boys)+'     '+girls.join(' + ')+' = '+add(girls)+'     '+boys[0]+' + '+girls[0]+' = '+all[2][0]])
   }else{
    p=`${top} pupils each chose either ${first} or ${second}. `+(id===7?
     `${boys[0]} boys and ${girls[0]} girls chose ${first}. ${boys[1]} boys chose ${second}. `:
     `${all[2][0]} chose ${first}. ${boys[1]} boys chose ${second} and ${girls[0]} girls chose ${first}. `)+
     'Complete the table and draw a '+kind+' bar chart on paper.'
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i+j!==4)missing.push([i,j])
    steps.push(id===7?['Add the first two groups to get the first total.',boys[0]+' + '+girls[0]+' = '+all[2][0]]:['Subtract the girls from the first total to find the boys.',all[2][0]+' - '+girls[0]+' = '+boys[0]],
     ['Subtract the first total from the class size.',top+' - '+all[2][0]+' = '+all[2][1]],['Find the remaining girls in the second column.',all[2][1]+' - '+boys[1]+' = '+girls[1]],['Check the row totals.',boys.join(' + ')+' = '+add(boys)+'     '+girls.join(' + ')+' = '+add(girls)])
   }
   steps.push(id===7?['Start both bars in each pair at zero. Use a key.',first+' → '+boys[0]+', '+girls[0]+'     '+second+' → '+boys[1]+', '+girls[1]]:['Draw boys first. Add girls above them up to the total.',first+' → '+boys[0]+' then '+all[2][0]+'     '+second+' → '+boys[1]+' then '+all[2][1]])
  }
  missing.forEach(([i,j],k)=>fields.push(field(alphabet[k].toUpperCase(),all[i][j])))
  return multi(p,'',fields,steps,{grid:{rows,head,all,missing},plot:grid?null:{type:id===7?'dual':'stack',labels,values:[boys,girls],keys:rows.slice(0,2),unit:'Pupils'}})
 }
 if(id===9){
  const labels=['Mon','Tue','Wed','Thu','Fri']
  const first=book?[3,5,6,7,4]:[r(1,4),r(3,6),r(2,6),r(3,7),r(1,4)]
  const second=book?[6,4,6,6,8]:[first[0]+r(1,4),r(2,6),r(4,8),r(4,8),r(6,9)]
  if(add(second)<=add(first)){second[1]=first[1]+1;second[2]=first[2]+1;second[3]=first[3]+1}
  const keys=book?['Paula','Rose']:pick(['Paula','Rose'],['Mia','Zoe'],['Max','Sam'],['Eva','Anna']),[u,v]=keys
  const plot={type:'read',labels,values:[first,second],keys,unit:'Miles',hide:mid?3:-1}
  const diff=second[0]-first[0],gap=add(second)-add(first)
  const ask=`How much farther did ${v} run on Monday than ${u}?`
  const steps=[['Use the key to read the two Monday bars.',u+' = '+first[0]+', '+v+' = '+second[0]],['Subtract the shorter distance from the longer.',second[0]+' - '+first[0]+' = '+diff+' miles']]
  if(!mid)return num(ask,'',diff,steps,{plot,unit:'miles'})
  const clue=`${v} ran ${second[3]} miles on Thursday. Draw that missing bar. `
  if(!hard)return num(clue+`How many miles did ${v} run from Monday to Friday?`,'',add(second),[['Fill the Thursday gap using the key.',v+' → '+second[3]],['Add the five distances for the same person.',second.join(' + ')+' = '+add(second)]],{plot,unit:'miles'})
  return multi(ask+' '+clue+`${v} rests on Saturday. How far must ${u} run on Saturday to tie the weekly totals?`,'',[field('Monday gap',diff,'','miles'),field('Saturday',gap,'','miles')],
    [...steps,['Complete Thursday using the same key and scale.',v+' → '+second[3]+' miles'],['Add each week separately, including the missing Thursday bar.',u+' → '+first.join(' + ')+' = '+add(first)],[v+' rests on Saturday, so the total stays the same.',second.join(' + ')+' = '+add(second)],['Find the gap between the weekly totals.',add(second)+' - '+add(first)+' = '+gap+' miles']],{plot,tip:'Add all five days for each runner before subtracting the totals.'})
 }
 if(id===10){
  const labels=['Mon','Tue','Wed','Thu','Fri','Sat'].slice(0,hard?6:mid?5:4)
  const xs=book?[42,47,3,36,40,31]:shuffle(Array.from({length:mid?48:18},(_,i)=>i+2)).slice(0,labels.length)
  const day=labels[xs.indexOf(Math.max(...xs))],sum=add(xs)
  const plot={type:'line',labels,values:[xs],unit:'Customers',keys:['Customers']}
  const ask='Draw a line graph of customers at an ice cream shop. '
  const steps=[['Mark the days at equal intervals and plot one point per day.',labels.map((v,i)=>v+' '+xs[i]).join(' · ')],['Join the points in order. Read the day below the highest point.',day+' → '+Math.max(...xs)]]
  if(!mid)return num(ask+'How many customers came on the busiest day?','',Math.max(...xs),steps,{plot})
  if(!hard)return num(ask+'Which day was busiest?','',day,steps,{kind:'day',plot})
  return multi(ask+'Which day was busiest? How many customers visited in total?','',[field('Busiest day',day,'day'),field('Total',sum)], [...steps,['Add each daily value once. A low point still counts.',xs.join(' + ')+' = '+sum]],{plot})
 }
 if(id===11){
  const k=book?8:hard?r(8,19):mid?r(5,12):r(2,7)
  const n=book?79:k*k+r(1,2*k),near=Math.round(Math.sqrt(n)*10)/10
  const low=Math.floor(Math.sqrt(n)*10)/10,high=+(low+0.1).toFixed(1)
  const square=v=>+(v*v).toFixed(4)
  return num('Estimate the square root to one decimal place.','√'+n,near.toFixed(1),[
   ['Find the two whole-number squares either side.',k+'² = '+k*k+'     '+(k+1)+'² = '+(k+1)**2],
   ['Narrow the gap by squaring neighbouring tenths.',low+'² = '+square(low)+'     '+high+'² = '+square(high)],
   ['Square the halfway point to check which tenth is closer.',(low+.05).toFixed(2)+'² = '+square(low+.05)+'     √'+n+' ≈ '+near.toFixed(1)]],{root:{k,n,near},kind:'decimal',tip:'The estimate must be between '+k+' and '+(k+1)+'. Square nearby tenths to narrow the gap.'})
 }

 if(id===12){
  const sim=(expr,ans,line,why)=>num('Simplify.',expr,ans,[[why,line],['Write the result without multiplication signs.',ans]],{kind:'simplify',tip:why})
  if(book)return sim('8a - 3a + 2b - 4b','5a - 2b','(8 - 3)a + (2 - 4)b','Collect the a terms together and the b terms together. Keep each sign.')
  const z=pick('b','p','s','h'),t=(n,y)=>n===1?y:n+y
  if(L===1)return sim(a+x+' + '+b+x,t(a+b,x),'('+a+' + '+b+')'+x,'Add the counts of the same letter.')
  if(L===2)return sim('-'+a+x+' + '+(a+b)+x+' + '+c+x,(b+c)+x,'(-'+a+' + '+(a+b)+' + '+c+')'+x,'Include the sign in front of each term.')
  if(L===3)return sim((a+b)+x+' - '+a+x+' + '+c+z+' - '+(c+d)+z,b+x+' - '+d+z,'('+ (a+b)+' - '+a+')'+x+' + ('+c+' - '+(c+d)+')'+z,'Keep the two letter families separate.')
  if(L===4||L===10){
   const sq=hard?' + '+c+x+'²':'',q=hard?b+a+1:b+a
   return sim('-'+q+' + '+c+x+' + '+b+sq+' - '+x,(hard?c+x+'² + ':'')+t(c-1,x)+' - '+(q-b),'('+c+' - 1)'+x+' + ('+b+' - '+q+')'+sq,'A single letter has a coefficient of 1. Keep squared terms separate.')
  }
  if(L===5||L===6)return sim(a+x+' × '+b+(L===5?z:x),a*b+x+(L===5?z:'²'),a+' × '+b+' × '+x+' × '+(L===5?z:x),'Multiply numbers together and then the letters.')
  if(L===7)return sim(a+x+' × '+b+x+' × '+c+x,a*b*c+x+'³',a+' × '+b+' × '+c+' × '+x+'³','Three copies of the same factor give the third power.')
  if(L===8)return sim(a+x+' × '+x+'³',a+x+'⁴',a+x+'^(1 + 3)','A single factor adds one to the power.')
  return sim((a*b)+x+'² ÷ ('+b+x+')',a+x,'('+a*b+' ÷ '+b+') × ('+x+'² ÷ '+x+')','Divide the numbers and cancel one copy of the letter.')
 }
 if(id===13){
  const p=book?5:a,q=book?6:b,r1=book?9:c,vals='p = '+p+', q = '+q+', r = '+r1
  const sets=[
   [d+'p',d+' × '+p,d*p],[d+'p + q',d+' × '+p+' + '+q,d*p+q],[d+'p + '+c+'q',d+' × '+p+' + '+c+' × '+q,d*p+c*q],
   [a*d+c+' - '+d+'p',a*d+c+' - '+d+' × '+p,c],['pq - r',p+' × '+q+' - '+r1,p*q-r1],
   [a+'r - '+d+'q + p',a+' × '+r1+' - '+d+' × '+q+' + '+p,a*r1-d*q+p],
   ['p(q + r)',p+' × ('+q+' + '+r1+')',p*(q+r1)],['p² - r',p+'² - '+r1,p*p-r1],
   [d+'q² - pr',d+' × '+q+'² - '+p+' × '+r1,d*q*q-p*r1],['(p - q)² + '+d+'r','('+p+' - '+q+')² + '+d+' × '+r1,(p-q)**2+d*r1]]
  const [exp,line,ans]=sets[L-1]
  return num('Find the value when '+vals+'.',exp,ans,[['Put each number in place of its letter.',line],['Work out brackets and powers before products. Finish with addition or subtraction.',line+' = '+ans]],{tiles:['p = '+p,'q = '+q,'r = '+r1]})
 }
 if(id===14){
  const n=book?4:2*c,m=book?2:a,k=book?10:2*d,bottom=hard?c:2
  const expr=!mid?'n + '+k+'m':`n(${k} ${L===8||L===10?'-':'+'} ${L>5?b:''}m)`
  const op=L===8||L===10?-1:1,term=(L>5?b:1)*m
  const num1=mid?n*(k+op*term):n+k*m
  const line=!mid?n+' + '+k+' × '+m:n+' × ('+k+signed(op*term)+')'
  return num('Use the formula to find P when n = '+n+' and m = '+m+'.','',num1/bottom,[
   ['Replace the letters in the top of the fraction.',line],['Calculate the entire top before dividing.',line+' = '+num1],['Divide the result by the denominator.',num1+' ÷ '+bottom+' = '+num1/bottom]],{formula:[expr,bottom],tiles:[line,num1+' ÷ '+bottom,String(num1/bottom)]})
 }
 if(id===15){
  const f=book?14:hard?r(8,21):mid?r(4,12):r(2,5)
  let m=book?1:mid?r(2,hard?13:7):1,n=book?2:m+r(1,hard?11:5)
  while(gcd(m,n)>1)n++
  return num('Simplify the fraction.',m*f+'/'+(n*f),m+'/'+n,[['Find the highest factor shared by both numbers.',m*f+' = '+m+' × '+f+'     '+n*f+' = '+n+' × '+f],['Divide the top and the bottom by the same number.',m*f+' ÷ '+f+' = '+m+'     '+n*f+' ÷ '+f+' = '+n]],{kind:'fraction',tiles:[m*f+'/'+(n*f),'÷ '+f,m+'/'+n],share:[m,n]})
 }
 if(id===16||id===22){
  if(book&&id===16)return frac('Subtract and simplify.','3/4 - 1/9',23,36,[['Choose 36 because both 4 and 9 divide it.','4 × 9 = 36'],['Scale the tops and bottoms by matching factors.','3/4 = 27/36     1/9 = 4/36'],['Count the remaining thirty-sixths.','27 - 4 = 23']],{tiles:['27/36','− 4/36','23/36']})
  if(book&&id===22)return num('Expand and simplify.','-3y(y - 3)','-3y² + 9y',[['Multiply the first term by the entire outside factor.','-3y × y = -3y²'],['Two negative factors give a positive product.','-3y × (-3) = 9y'],['Write the two different terms together.','-3y² + 9y']],{kind:'simplify',tiles:['-3y × y','+ (-3y) × (-3)','-3y² + 9y']})
  const old=id===16?8:6
  const item=earlier({topic:old,draws:Array.from({length:16},(_,i)=>i+1===old?[draw]:null)})[old-1].items[0]
  if(id===16&&L===10){
   const k=pick(3,4,5,6,7,9),n=r(1,k-1)
   return frac('Work out the sum in simplest form. Use a mixed number if needed.','1/2 + '+n+'/'+(2*k)+' + '+(k-1)+'/'+k,k+n+2*(k-1),2*k,[['Use '+2*k+' as the common denominator.',k+'/'+(2*k)+' + '+n+'/'+(2*k)+' + '+2*(k-1)+'/'+(2*k)],['Add only the numerators.',k+' + '+n+' + '+2*(k-1)+' = '+(k+n+2*(k-1))]])
  }
  if(id===22&&(L===4||L===6||L===7)){
   const coef=L===4?'':x,neg=L!==7,side=L===6?-1:1,num=(neg?-a:a),prod=num*b*side
   const line=num+coef+' × '+(L===7?c:'')+x+' + ('+num+coef+') × ('+(b*side)+')'
   return numItem()
   function numItem(){
    const ans=num*(L===7?c:1)+x+(coef?'²':'')+signed(prod)+coef
    return {p:'Expand and simplify.',expr:num+coef+'('+(L===7?c:'')+x+signed(b*side)+')',answer:ans,kind:'simplify',steps:[['Multiply both terms by the complete outside factor.',line],['Keep the sign of each product and combine letters.',ans]]}
   }
  }
  return {...item,legacyId:old}
 }
 if(id===17||id===18){
  const w=book?(id===17?2:4):r(mid?3:1,hard?16:mid?9:5),den=book?(id===17?5:3):r(mid?4:2,hard?17:mid?10:6)
  let rem=book?(id===17?3:2):r(1,den-1);while(gcd(rem,den)!==1)rem=rem% (den-1)+1
  const top=w*den+rem,im=top+'/'+den,mix=w+' '+rem+'/'+den,f=id===17&&hard?pick(2,3,4):1
  if(id===17)return num('Write this improper fraction as a mixed number in simplest form.',top*f+'/'+(den*f),mix,[['Count complete groups of '+den*f+'.',top*f+' ÷ '+den*f+' = '+w+' remainder '+rem*f],['Place the remainder above the denominator. Simplify the fraction.',w+' '+rem*f+'/'+den*f+' = '+mix]],{kind:'mixed',pieces:[w,rem,den]})
  return num('Write this mixed number as an improper fraction.',mix,im,[['Each whole is worth '+den+' pieces.',w+' × '+den+' = '+w*den],['Include the remaining pieces and keep the denominator.',w*den+' + '+rem+' = '+top+'     → '+im]],{kind:'improper',pieces:[w,rem,den]})
 }
 if(id===19||id===24){
  const [v,u,z,y]=book?(id===19?[15,3,9,5]:[3,2,5,2]):factors()
  function factors(){const v=mid?r(3,11):r(2,6),u=r(1,v-1),z=mid?r(3,12):r(2,6),y=r(1,z-1);return [v,u,z,y]}
  const one=hard&&id===19?(L===10?b*v+1:a*v):u,two=hard&&id===19?c*z+1:y
  let expr=book?'3/15 × 5/9':rat(one,v)+' × '+rat(two,z)
  const p=id===19?'Multiply. Simplify and use a mixed number if necessary.':book?'2/3 of a class have a mobile phone. Of those pupils, 2/5 also own a tablet. What fraction of the class have both?':pick(
   `${u}/${v} of a class have a mobile phone. ${y}/${z} of that group also have a tablet. What fraction of the class have both?`,
   `${u}/${v} of a garden is planted with flowers. ${y}/${z} of the flower area is roses. What fraction of the garden is roses?`,
   `${u}/${v} of the pupils take the bus. ${y}/${z} of the bus riders read on the journey. What fraction of all pupils do both?`)
  const steps=[[id===24?'The second share acts on the first group. Multiply.':'Write each factor as a single fraction.',one+'/'+v+' × '+two+'/'+z],['Multiply the tops and multiply the bottoms.',one+' × '+two+' = '+one*two+'     '+v+' × '+z+' = '+v*z]]
  return frac(p,id===19?expr:'',one*two,v*z,steps,{product:[one,v,two,z],tip:'The word “of” links two shares by multiplication. Multiply tops and bottoms separately.'})
 }
 if(id===20){
  const pct=book?65:L===10?r(101,299):hard?pick(6.25,12.5,37.5,62.5,87.5,18.75,31.25,56.25,68.75,93.75):mid?r(1,99):r(1,19)*5
  const decimal=pct/100,fr=rat(Math.round(pct*100),10000,true)
  const given=[0,1,2,1,0,0,1,2,0,2][L-1]
  const cells=[field('Fraction',fr,'improper'),field('Percentage',pct,'decimal','%'),field('Decimal',decimal,'decimal')]
  const work=[['Divide the numerator by the denominator to get the decimal.',fr+' = '+decimal],['Multiply the decimal by 100.',decimal+' × 100 = '+pct+'%'],['Divide the percentage by 100.',pct+' ÷ 100 = '+decimal],['Write the decimal over a power of ten and reduce.',Math.round(decimal*10000)+'/10000 = '+fr]]
  return num('Complete the table. Give the fraction in simplest form as a single fraction.','',fr+' = '+pct+'% = '+decimal,[work[[0,2,1][given]],work[given?3:1]],{given,cells,fields:cells.filter((_,i)=>i!==given),tiles:[fr,pct+'%',String(decimal)]})
 }
 if(id===21){
  if(book)return num('Find 5/7 of 42 kilometres.','',30,[['Divide the length into seven equal shares.','42 ÷ 7 = 6 km'],['Count five shares.','5 × 6 = 30 km']],{unit:'km',share:[5,7]})
  if(L<=5){
   const day=L===4,den=day?pick(3,4,6,8,12):r(2,mid?12:8),m=r(1,den-1),amt=day?24:den*r(3,mid?22:12),unit=day?'hours':pick('km','kg','litres')
   return num('Find '+m+'/'+den+' of '+(day?'one day':amt+' '+unit)+(day?' in hours.':'.'),'',amt/den*m,[[day?'One day has 24 hours. Split it equally.':'Divide by the denominator to find one share.',amt+' ÷ '+den+' = '+amt/den],['Multiply by the number of shares.',amt/den+' × '+m+' = '+amt/den*m]],{unit,share:[m,den]})
  }
  const pct=L===6?r(1,9)*10:r(11,89),amt=100*r(1,hard?20:5),money=L===7||L===10,result=pct*amt/100
  return num('Find '+pct+'% of '+(money?'€'+amt:amt+' litres')+'.','',result,[['Divide by 100 to find one per cent.',amt+' ÷ 100 = '+amt/100],['Multiply by the percentage.',amt/100+' × '+pct+' = '+result]],{unit:money?'€':'litres',share:[pct,100]})
 }
 if(id===23){
  if(book)return frac('A metal bar is 20 9/10 cm long. A piece measuring 6 1/2 cm is cut off. What length remains?','',144,10,[['Convert halves to tenths.','1/2 = 5/10'],['Subtract the wholes and then the tenths.','20 - 6 = 14     9/10 - 5/10 = 4/10'],['Write this length as tenths.','14 4/10 = 144/10']],{unit:'cm',tiles:['20 9/10','− 6 5/10','14 2/5']})
  const k=pick(2,3,4,5),den=mid?2*k:k,w=r(9,24),t=r(2,w-2),m=r(1,k-1),j=hard?r(1,2*m-1):r(1,den-1)
  const top=w*den+j,cut=(t*k+m)*(den/k)
  return frac(`A metal bar is ${rat(top,den)} cm long. A piece measuring ${rat(t*k+m,k)} cm is cut off. What length remains? Give a simplified mixed number or whole number.`,'',top-cut,den,[['Write both lengths with the same denominator.',rat(top,den)+' = '+top+'/'+den+'     '+rat(t*k+m,k)+' = '+cut+'/'+den],['Subtract the piece that was removed.',top+' - '+cut+' = '+(top-cut)]],{unit:'cm',tiles:[rat(top,den),'− '+rat(cut,den),rat(top-cut,den)]})
 }
 if(id===25){
  const den=book?3:r(2,mid?9:5),m=book?1:mid?r(1,den-1):1,total=book?36:den*r(3,8),n=total/den*m
  const p=`There are ${total} pupils in a class. ${m}/${den} are boys and the rest are girls. `
  const steps=[['Find one equal share.',total+' ÷ '+den+' = '+total/den],['Count the boys.',total/den+' × '+m+' = '+n],['Everyone else is in the second group.',total+' - '+n+' = '+(total-n)]]
  if(!mid)return num(p+'How many boys are there?','',n,steps.slice(0,2),{share:[m,den]})
  if(hard){
   const extra=r(2,7)
   steps.push(['Only the group of girls changes.',(total-n)+' + '+extra+' = '+(total-n+extra)])
   return multi(p+extra+' more girls join. How many boys and girls are there now?','',[field('Boys',n),field('Girls',total-n+extra)],steps,{share:[m,den]})
  }
  return multi(p+'How many boys and how many girls are there?','',[field('Boys',n),field('Girls',total-n)],steps,{share:[m,den]})
 }
// A row stands for several containers. Its frequency is a count, not a second value.
 if(id===26){
  const [item,box,boxes]=book?['sweets','bag','bags']:pick(['sweets','bag','bags'],['pencils','box','boxes'],['stickers','pack','packs'],['apples','basket','baskets'],['marbles','bag','bags'])
  const n=book?5:[2,3,3,2,3,3,4,4,5,5][L-1]
  const count=book?20:[r(5,12),r(8,12),r(7,11),4,5,10,10,20,20,25][L-1]
  const start=mid?r(6,hard?28:17):r(2,8)
  const values=book?[23,24,25,26,27]:[start]
  while(values.length<n)values.push(values.at(-1)+(L>=10?r(2,6):L===4?2:L===7?r(1,3):1))
  const freq=book?[1,4,9,3,3]:Array(n).fill(1)
  if(!book){
   for(let j=n;j<count;j++)freq[r(0,n-1)]++
   if(freq.every(f=>f===freq[0])){freq[0]--;freq[n-1]++}
  }
  const subtotals=values.map((v,i)=>v*freq[i]),sum=add(subtotals)
  const mean=sum/count,which=freq.indexOf(Math.max(...freq))
  const kind=L===1?'count':L===2?'group':L===3?'sum':'mean'
  const tally={item,box,boxes,count,values,freq,subtotals,sum,mean,which,kind}
  const share=values[which]+' × '+freq[which]+' = '+subtotals[which]
  const counting=['Add the frequencies. Each '+box+' counts once.',freq.join(' + ')+' = '+count+' '+boxes]
  const grouping=['The row for '+values[which]+' represents '+freq[which]+' '+boxes+'. Multiply to count their '+item+'.',share+' '+item]
  const adding=['Multiply each value by its frequency. Add the row totals.',subtotals.join(' + ')+' = '+sum+' '+item]
  const intro='The table shows how many '+item+' are in each of '+(book||L>=4&&L<=6||L===9?count+' ': 'several ')+boxes+'. '
  if(kind==='count')return num(intro+'How many '+boxes+' are there?','',count,[['Read the frequency column. It tells you how many '+boxes+' are in each row.',values[0]+' '+item+' → '+freq[0]+' '+(freq[0]===1?box:boxes)],counting],{kind:'decimal',unit:boxes,tally,tip:'Count the containers by adding the frequencies.'})
  if(kind==='group')return num('Look at the '+boxes+' with '+values[which]+' '+item+' each. How many '+item+' do those '+boxes+' hold altogether?','',subtotals[which],[['Find the frequency for '+values[which]+' '+item+'.',freq[which]+' '+boxes],grouping],{kind:'decimal',unit:item,tally,tip:'Multiply the value in the chosen row by the frequency in the same row.'})
  if(kind==='sum')return num(intro+'How many '+item+' are there altogether?','',sum,[grouping,adding],{kind:'decimal',unit:item,tally,tip:'The frequencies count '+boxes+'. Multiply each value by its frequency to count the '+item+'.'})
  const steps=[counting,grouping,adding,['Share the total equally across all '+count+' '+boxes+'.',sum+' ÷ '+count+' = '+mean]]
  return num(intro+'Calculate the mean number of '+item+' per '+box+'.','',mean,steps,{kind:'decimal',unit:item+' per '+box,tally,tip:'Each '+box+' counts once. Multiply each value by its frequency, add the products and divide by '+count+'.'})
 }
 throw Error('Unknown semester exercise')
 }
}


export const fingerprint=q=>JSON.stringify([q.id,q.p,q.expr,q.match,q.plot,q.grid,q.formula,q.cells?.[q.given],q.tally])
export function generate(){
 const examples=[9,9,5,8,8,9,9,9,9,9,6,2,7,4,1,6,2,2,4,0,2,5,5,7,5,8]
 return topics.map(t=>({...t,items:[t.id===26?3:1,5,9,examples[t.id-1]].map((rank,j)=>({...make(t.id,t.id*1730+rank,j===3),points:1,number:j+1,key:t.id+':'+j,part:j===3?'Booklet':alphabet[j]}))}))
}
export function materialize(s){
 return topics.slice(0,s.draws.length).map((t,i)=>{
  const items=(s.draws[i]||[]).map((draw,j)=>({...make(t.id,draw),practice:!!s.topic,key:t.id+':'+j,part:s.topic?String(j+1):alphabet[j],number:j+1,points:pointsFor(s,i)}))
  return {...t,items,marks:add(items.map(q=>q.points))}
 })
}
export function createSet(seed,topic,recent=[],count=10,ranks=null){
 const {r,pick}=random(seed)
 const last=recent.filter(s=>s&&s.topic===topic&&!s.keys).slice(0,2)
 const avoid=new Set(last.flatMap(s=>materialize(s).flatMap(t=>t.items.map(fingerprint))))
 const seen=new Set()
 return topics.map(({id},i)=>{
  if(topic&&id!==topic)return null
  const levels=topic?(ranks||(count===12?[0,1,2,pick(0,1,2),3,4,5,6,7,8,9,pick(7,8,9)].sort((a,b)=>a-b):[0,1,2,3,4,5,6,7,8,9])):spec[i][0]
  return levels.map(rank=>{
   for(let j=0;j<600;j++){
    const draw=r(1,400000000)*10+rank,q=make(id,draw),key=fingerprint(q)
    if(seen.has(key)||j<180&&avoid.has(key))continue
    seen.add(key);return draw
   }
   throw Error('Could not generate an exercise for '+id)
  })
 })
}


import {check,clean,fields} from './maths.js?v=8'
export function grade(q,values=[]){
 const checks=fields(q).map((f,i)=>{
  const s=clean(values[i]),kind=f.kind
  const answer=clean(f.answer)
  const metricHint=q.stats?({Mode:'Count how often each value occurs. The value with the most copies wins.',Median:'Sort the list before choosing the middle. If two middle values remain, take their mean.',Mean:'Add all the values, including repeats, then divide by the count.',Range:'Take the smallest value away from the largest.'})[f.name]:''
  const hint=f.name&&q.grid?'Check box '+f.name+'. Find a row or column with a single gap. Subtract the known values from the total.':metricHint||q.tip||q.steps[0][0]
  if(!s)return {ok:false,why:'Try this part using the steps below.'}
  if(q.tally?.kind==='mean'){
   const {count,values,item,boxes,sum,mean}=q.tally
   const x=Number(s)
   if(x!==mean){
    if(x===sum)return {ok:false,why:'You found the total number of '+item+'. Now divide by the '+count+' '+boxes+'.'}
    if(x===count)return {ok:false,why:'You found the number of '+boxes+'. Divide the total number of '+item+' by this count.'}
    if(x===sum/values.length||x===add(values)/values.length)return {ok:false,why:'There are '+values.length+' different values but '+count+' '+boxes+'. Use each value as many times as its frequency shows.'}
    if(x<values[0]||x>values.at(-1))return {ok:false,why:'The mean must be between '+values[0]+' and '+values.at(-1)+'. Check the row totals and the number of '+boxes+'.'}
   }
  }
  if(kind==='letter')return {ok:s.replace(/[.)]$/,'')===answer,why:'Read the definition for '+f.name+' again. '+vocabRules[words.indexOf(f.name)]}
  if(kind==='day')return {ok:[answer,({mon:'monday',tue:'tuesday',wed:'wednesday',thu:'thursday',fri:'friday',sat:'saturday'})[answer]].includes(s),why:'Read the day below the highest point.'}
  if(q.id===11&&Math.abs(Number(s)-Math.sqrt(q.root.n))<.051&&Number(s)!==Number(answer))return {ok:false,why:'Round the estimate to just one decimal place.'}
  if(q.id===20&&f.unit==='%'&&Math.abs(Number(s)*100-Number(answer))<1e-8)return {ok:false,why:'You have the decimal. Multiply by 100 for the percentage.'}
  if(q.id===20&&f.name==='Fraction'&&s.includes(' '))return {ok:false,why:'Use one fraction in the table, even when it is greater than 1.'}
  return check({...q,...f,id:q.legacyId||0,rank:q.rank||1,tip:hint},values[i])
 })
 const ok=checks.every(c=>c.ok)
 return {checks,ok,marks:ok?q.points:0}
}

