import {gcd,rat} from './maths.js'
export const topics=[
 ['Simplifying expressions','Algebra','Think of a as a bag of apples. Four bags plus seven bags makes eleven bags. The number in front counts how many you have.','Only combine terms with exactly the same letters and powers. Adding a + a gives 2a. Multiplying a × a gives a².'],
 ['Words to algebra','Algebra','Start with the quantity you know. Read each phrase slowly and translate one action at a time.','“More than” means add. “Less than” means take away from the starting amount. “Twice” means two copies.'],
 ['Using formulae','Algebra','A formula is a recipe. Replace each letter with its value, then do the operations in the right order.','Do brackets and powers first, then multiplication or division, then addition or subtraction. Include the units in your working.'],
 ['Substitution','Algebra','Every copy of a letter stands for the same number. Write the number in its place before you calculate.','Use brackets around negative values so the minus sign stays with the number. Letters side by side mean multiply.'],
 ['Writing formulae','Algebra','Imagine buying one item, then two, then three. The price per item repeats. A starting fee stays the same.','Multiply each rate by the number of items. Add a fixed charge only once. The letter on the left names the total.'],
 ['Expanding brackets','Algebra','An outside factor multiplies every term inside its bracket. Two copies of (x + 3) give two x terms and six ones.','Keep the sign attached to each factor. A negative times a negative is positive. Collect like terms at the end.'],
 ['Area & perimeter','Geometry','Area tells you how many square tiles fit inside. Perimeter tells you the length of a fence around the edge.','Area uses length × width and square units. Perimeter adds all four sides and uses ordinary length units.'],
 ['Adding & subtracting fractions','Fractions','You can count slices together once they are the same size. Change the names of the fractions without changing their values.','Multiply top and bottom by the same number to match denominators. Add or subtract the tops and keep the bottom. Then simplify.'],
 ['Fractions, decimals & percentages','Percentages','A fraction, a decimal and a percentage can all describe the same shaded part of a square. Each small square is one hundredth.','Per cent means out of 100. Divide the top by the bottom for a decimal. Multiply a decimal by 100 to get a percentage.'],
 ['Finding percentages','Percentages','The whole is always 100%. Decide whether you need to find a part or the percentage that a part represents.','To find a part, multiply the whole by the percentage divided by 100. To find the percentage, divide the part by the whole and multiply by 100.'],
 ['Multiplying fractions','Fractions','A fraction of an amount means equal groups. The bottom says how many groups to make. The top says how many to take.','“Of” means multiply. Multiply the tops together and the bottoms together. Cancel common factors to simplify.'],
 ['Mixed numbers','Fractions','A mixed number contains whole units and a fraction. Count every piece, including all the pieces in the wholes.','To make one fraction, multiply the whole number by the denominator, then add the numerator. To go back, divide and keep the remainder.'],
 ['Adding distances','Word problems','Draw the two parts of the journey end to end. “Altogether” tells you to add both lengths.','Turn each length into one fraction. Match the denominators and add. The total must be longer than either part of the journey.'],
 ['Baking with fractions','Word problems','Imagine measuring the same amount for each cake. First find how much flour you use. Then compare that with the bag you started with.','Multiply for repeated amounts. Subtract to find what is left. A mixed number shows whole kilograms and the extra part.'],
 ['Finding the remainder','Word problems','The different colours are parts of the same whole. Work out the two known groups before you count the rest.','Both groups are measured against the original total. Check that the three groups add up to the number you started with.'],
 ['Triangle perimeter','Geometry','Trace all the way around the triangle. Each side counts once. Keep the x terms together and the plain numbers together.','First find a formula that works for any x in the problem. Then replace x with the given number. Check by adding the three side lengths.']
].map(([title,category,intro,rule],i)=>({title,category,intro,rule,id:i+1}))
const letters='abcdefg'
const str=(n,v)=>n===1?v:n+v
const signs=n=>n<0?' - '+Math.abs(n):n>0?' + '+n:''
const step=(...rows)=>rows
const q=(points,p,expr,answer,steps,extra={})=>({points,p,expr,answer:String(answer),steps,...extra})
const alg=(points,p,e,a,s,x={})=>q(points,p,e,a,s,{kind:'simplify',...x})
const arr=(...args)=>args
export function generate(seed=0){
 const original=seed===0
 let state=seed>>>0
 function rnd(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
 const r=(base,min=2,max=9)=>original?base:min+Math.floor(rnd()*(max-min+1))
 const choose=(...a)=>a[r(0,0,a.length-1)]
 const out=[]
 function put(id,items){
   items.forEach((item,j)=>{
    item.id=id;item.part=item.part??(items.length===1?'':letters[j]);item.key=id+':'+j
   })
   out.push({...topics[id-1],items,marks:items.reduce((n,t)=>n+t.points,0)})
 }
 {
 const a=r(4),b=r(7),c=r(9,6,12),d=r(2,2,5),e=r(5,4,10),f=r(3),g=r(2,1,3),h=r(4),j=r(3),k=r(4),l=r(2),m=r(5),o=r(6,6,12),p=r(2),t=r(4,2,5),u=r(5)
 const simplify='Simplify the expression.'
 put(1,[
 alg(1,simplify,a+'a + '+b+'a',(a+b)+'a',step(['Both terms count copies of a.',a+'a + '+b+'a'],['Add the numbers in front. Keep one a.','('+a+' + '+b+')a = '+(a+b)+'a']),{diagram:['tiles',a,b],tip:'Add the two numbers in front of a. The letter stays the same.'}),
 alg(1,simplify,c+'b - '+d+'b + b',(c-d+1)+'b',step(['A letter on its own has a hidden 1.',c+'b - '+d+'b + 1b'],['Count the copies that remain.','('+c+' - '+d+' + 1)b = '+(c-d+1)+'b'])),
 alg(2,simplify,e+'x + '+f+'y - '+g+'x + '+h+'y',str(e-g,'x')+' + '+(f+h)+'y',step(['Match the x terms, including the minus sign.',e+'x - '+g+'x = '+str(e-g,'x')],['Now add the y terms.',f+'y + '+h+'y = '+(f+h)+'y'],['The two groups are different. Keep both.',str(e-g,'x')+' + '+(f+h)+'y'])),
 alg(1,simplify,j+' × '+k+'m',j*k+'m',step(['This time you have equal groups.',j+' × '+k+' × m'],['Multiply the numbers and keep the letter.',j*k+'m'])),
 alg(1,simplify,l+'p × '+m+'q',l*m+'pq',step(['Put the numbers together and the letters together.',l+' × '+m+' × p × q'],['The product contains both letters.',l*m+'pq'])),
 alg(2,simplify,o+'n² + '+p+'n - '+t+'n² + '+u+'n',str(o-t,'n²')+' + '+(p+u)+'n',step(['Only the square terms belong together.',o+'n² - '+t+'n² = '+str(o-t,'n²')],['Count the single n terms separately.',p+'n + '+u+'n = '+(p+u)+'n'],['Keep the different powers apart.',str(o-t,'n²')+' + '+(p+u)+'n']))
 ])}
 {
 const a=r(7),b=r(5),c=r(3),d=r(4),e=r(3),div=r(2,2,4),part=['','','half','one third','one quarter'][div]
 const phrase='Write an algebraic expression for'
 put(2,[
 alg(1,phrase+' '+a+' more than n.','','n + '+a,step(['Start from the unknown amount.','n'],['“More than” adds to that amount.','n + '+a]),{kind:'algebra',diagram:['chunks',['Start','n'],['Add','+ '+a]],tip:'“More than” tells you to add. A > sign only compares numbers.'}),
 alg(1,phrase+' x multiplied by '+b+'.','',b+'x',step(['Turn the words into a product.','x × '+b],['Write the number in front of the letter.',b+'x']),{kind:'algebra'}),
 alg(1,phrase+' '+part+' of k.','','k/'+div,step(['Share k equally into '+div+' parts.','k ÷ '+div],['A fraction bar means divide.','k/'+div]),{kind:'algebra',tip:'Use the whole quantity k as the top of your fraction.'}),
 alg(1,phrase+' '+c+' less than twice m.','','2m - '+c,step(['Make two copies of m first.','m + m = 2m'],['Take away '+c+' from the result.','2m - '+c]),{kind:'algebra'}),
 alg(1,'Sara has t sweets. Nick has '+d+' more sweets than Sara. How many sweets does Nick have?','','t + '+d,step(['Nick starts with as many as Sara.','t'],['Add his extra sweets.','t + '+d]),{kind:'algebra',part:'e(i)'}),
 alg(1,'Sara has t sweets and Nick has '+d+' more than Sara. Write and simplify their total.','','2t + '+d,step(['Add both amounts.','t + (t + '+d+')'],['Collect the two t terms.','2t + '+d]),{part:'e(ii)'}),
 alg(2,'A pen costs p euros. A ruler costs €'+e+' less than twice the price of the pen. Write and simplify the total cost of one pen and one ruler.','','3p - '+e,step(['Find the price of the ruler.','2p - '+e],['Include the pen too.','p + (2p - '+e+')'],['Collect all three copies of p.','3p - '+e]),{part:'f'})
 ])}
 {
 const t=r(2,2,5),s=r(60,8,18)*(original?1:5),d=t*s,m=r(6),a=r(4),c=r(25,1,8)*(original?1:5),l=r(7.5,5,12)+(original?0:.5),w=r(3,2,5)
 put(3,[
 q(2,'A car travels '+d+' km in '+t+' hours. Use the formula to find its speed s.','s = d ÷ t',s,step(['Replace distance d and time t with their values.','s = '+d+' ÷ '+t],['Share the distance equally between the hours.','s = '+s+' km/h']),{unit:'km/h',diagram:['equal',d,t,s],tip:'Speed tells you the distance in one hour. Divide the distance by the number of hours.'}),
 q(1,'Find the force F when m = '+m+' and a = '+a+'.','F = ma',m*a,step(['Letters side by side mean multiplication.','F = m × a'],['Substitute both numbers and multiply.','F = '+m+' × '+a+' = '+m*a])),
 q(2,'Convert '+c+'°C to degrees Fahrenheit.','F = 1.8C + 32',1.8*c+32,step(['Replace C with the Celsius temperature.','F = 1.8 × '+c+' + 32'],['Multiply before you add.',1.8*c+' + 32 = '+(1.8*c+32)+'°F']),{unit:'°F',tip:'Multiply by 1.8 before adding 32.'}),
 q(2,'A rectangle has length l = '+l+' cm and width w = '+w+' cm. Find its perimeter P.','P = 2l + 2w',2*l+2*w,step(['Count two lengths and two widths.','2 × '+l+' + 2 × '+w],['Add both products.',2*l+' + '+2*w+' = '+(2*l+2*w)+' cm']),{unit:'cm',diagram:['rect',l,w]})
 ])}
 {
 const a=r(3,2,7),b=r(2,1,4),c=r(5,5,9),f=r(4,2,6),u=r(2,2,5)
 const p='Find the value when a = '+a+', b = -'+b+' and c = '+c+'.'
 put(4,[
 q(1,p,f+'a + c',f*a+c,step(['Replace each letter.',f+' × '+a+' + '+c],['Multiply first, then add.',f*a+' + '+c+' = '+(f*a+c)]),{diagram:['chunks',['a',a],['b','-'+b],['c',c]]}),
 q(1,p,'ab',-a*b,step(['Keep the minus sign in brackets.',a+' × (-'+b+')'],['A positive times a negative gives a negative.',-a*b+''])),
 q(1,p,'a² + c',a*a+c,step(['A square means multiply the number by itself.',a+'² + '+c+' = '+a+' × '+a+' + '+c],['Now add c.',a*a+' + '+c+' = '+(a*a+c)]),{tip:'Squaring a means a × a. Do this before adding c.'}),
 q(2,p,u+'(b + c)',u*(c-b),step(['Substitute both values inside the bracket.',u+'(-'+b+' + '+c+')'],['Solve the bracket first.','-'+b+' + '+c+' = '+(c-b)],['Multiply the result.',u+' × '+(c-b)+' = '+u*(c-b)]))
 ])}
 {
 const cost=r(8,4,15),fee=r(3,2,8),rate=r(2,2,5),k=r(12,5,18),name=choose('cows','goats','cats','dogs'),birds=choose('hens','ducks','geese'),v=name[0],w=birds[0]===v?'h':birds[0],bird=birds[0]===v?'hens':birds
 const taxi='A taxi costs €'+fee+' plus €'+rate+' per kilometre. '
 const edges=choose(4,3,5,6),shape={3:'an equilateral triangle',4:'a square',5:'a regular pentagon',6:'a regular hexagon'}[edges]
 put(5,[
 alg(1,'One cinema ticket costs €'+cost+'. Write a formula for the cost C in euros of n tickets.','',cost+'n',step(['Each ticket adds the same amount.','1 ticket = €'+cost+'     2 tickets = €'+cost*2],['Multiply the price by the number of tickets.','C = '+cost+' × n = '+cost+'n']),{prefix:'C',kind:'algebra',diagram:['tickets',cost]}),
 alg(2,taxi+'Write a formula for the cost C in euros of a journey of k kilometres.','',rate+'k + '+fee,step(['Only the charge per kilometre repeats.',rate+' × k = '+rate+'k'],['Include the starting charge once.','C = '+rate+'k + '+fee]),{prefix:'C',kind:'algebra',part:'b(i)'}),
 q(1,taxi+'How much does a '+k+' km journey cost?','',rate*k+fee,step(['Replace k with the distance.',rate+' × '+k+' + '+fee],['Add the fee after multiplying.',rate*k+' + '+fee+' = €'+(rate*k+fee)]),{unit:'€',part:'b(ii)'}),
 alg(1,'Write a formula for the perimeter P of '+shape+' with side length s.','',edges+'s',step(['There are '+edges+' equal sides.',Array(edges).fill('s').join(' + ')],['Count how many copies of s you have.','P = '+edges+'s']),{kind:'algebra',part:'c',prefix:'P'}),
 alg(2,'A farm has '+v+' '+name+' and '+w+' '+bird+'. Write a formula for the total number of legs L.','','4'+v+' + 2'+w,step(['Each of the '+name+' has four legs.','4 × '+v+' = 4'+v],['Each of the '+bird+' has two legs.','2 × '+w+' = 2'+w],['Add the two groups.','L = 4'+v+' + 2'+w]),{kind:'algebra',part:'d',prefix:'L'})
 ])}
 {
 const a=r(4),b=r(6),c=r(5),d=r(2),e=r(3),f=r(3),g=r(4),h=r(7),j=r(3),k=r(2),l=r(5),m=r(2,2,6),n=r(4,3,6),o=r(3,2,5),p=r(1,1,3),u=r(5,4,8),v=r(2,2,5),w=r(1,1,5),y=r(2,2,5),z=r(3,1,6)
 const prompt='Expand and simplify.'
 put(6,[
 alg(1,prompt,a+'(x + '+b+')',a+'x + '+a*b,step(['Multiply both terms by the outside number.',a+' × x + '+a+' × '+b],['Write the products.',a+'x + '+a*b]),{diagram:['expand',a,b]}),
 alg(1,prompt,c+'('+d+'y - '+e+')',c*d+'y - '+c*e,step(['Keep the subtraction sign.',c+' × '+d+'y - '+c+' × '+e],['Multiply in each pair.',c*d+'y - '+c*e])),
 alg(1,prompt,'-'+f+'(a + '+g+')','-'+f+'a - '+f*g,step(['The negative belongs to the outside factor.','(-'+f+') × a + (-'+f+') × '+g],['Both products are negative.','-'+f+'a - '+f*g])),
 alg(1,prompt,'x(x - '+h+')','x² - '+h+'x',step(['Multiply both terms by x.','x × x - x × '+h],['Two x factors make a square.','x² - '+h+'x'])),
 alg(2,prompt,j+'m('+k+'m + '+l+')',j*k+'m² + '+j*l+'m',step(['Multiply coefficients and letters.',j+'m × '+k+'m = '+j*k+'m²'],['Only the first product has two m factors.',j+'m × '+l+' = '+j*l+'m'],['Add both products.',j*k+'m² + '+j*l+'m'])),
 alg(2,prompt,m+'(x + '+n+') + '+o+'(x - '+p+')',(m+o)+'x'+signs(m*n-o*p),step(['Expand each bracket.',m+'x + '+m*n+' + '+o+'x - '+o*p],['Group the x terms and the constants.',m+'x + '+o+'x + '+m*n+' - '+o*p],['Collect each group.',(m+o)+'x'+signs(m*n-o*p)])),
 alg(2,prompt,u+'('+v+'a + '+w+') - '+y+'(a - '+z+')',(u*v-y)+'a + '+(u*w+y*z),step(['The second outside factor is negative.','(-'+y+') × (-'+z+') = +'+y*z],['Expand both brackets.',u*v+'a + '+u*w+' - '+y+'a + '+y*z],['Collect letters and numbers separately.',(u*v-y)+'a + '+(u*w+y*z)]))
 ])}
 {
 const a=r(5,2,8),b=r(3,2,5),x=r(4,4,9),diagram=['rect','(x + '+a+')',b]
 put(7,[
 alg(2,'Write the area A in terms of x. Expand the brackets.','',b+'x + '+b*a,step(['Multiply the width by the entire length.','A = '+b+'(x + '+a+')'],['Multiply both parts of the length by '+b+'.','A = '+b+'x + '+b*a]),{prefix:'A',diagram}),
 q(1,'Find the area A when x = '+x+'.','',b*(x+a),step(['Find the length.',x+' + '+a+' = '+(x+a)+' cm'],['Multiply length by width.',(a+x)+' × '+b+' = '+b*(a+x)+' cm²']),{unit:'cm²',diagram}),
 alg(2,'Write the perimeter P in terms of x. Simplify your answer.','','2x + '+2*(a+b),step(['Trace both lengths and both widths.','P = 2(x + '+a+') + 2 × '+b],['Expand and collect the ordinary numbers.','P = 2x + '+2*a+' + '+2*b+' = 2x + '+2*(a+b)]),{prefix:'P',diagram})
 ])}

 const f=(n,d)=>n+'/'+d
 const simple='Give your answer in simplest form. Use a mixed number if needed.'
 function sumFrac(points,values){
   let den=values.reduce((n,[,d])=>n*d/gcd(n,d),1)
   let parts=values.map(([n,d])=>n*(den/d)),total=parts.reduce((n,a)=>n+a,0)
   const join=(v)=>v.map(([a,b],i)=>(i?(a<0?' - ':' + '):'')+f(Math.abs(a),b)).join('')
   let lines=[]
   if(values.some(([,d])=>d!==den))lines.push(['Use '+den+' as the common denominator. Scale each top by the same factor as its bottom.',join(parts.map(n=>[n,den]))])
   lines.push(['The slices now have equal size. Keep the bottom and work across the tops.',parts.map((n,i)=>i?signs(n):n).join('')+' = '+total+'     so you have '+f(total,den)])
   if(gcd(total,den)>1)lines.push(['Divide top and bottom by '+gcd(total,den)+'.',f(total,den)+' = '+rat(total,den,true)])
   if(total>den&&total%den)lines.push(['Separate full groups of '+den+' from the extra slices.',rat(total,den,true)+' = '+rat(total,den)])
   return q(points,simple,join(values),rat(total,den),lines,{kind:'fraction',diagram:['bars',...values],tip:'Check the size of each slice before adding or subtracting. Keep the sign with each fraction.'})
 }
 {
 const d=r(9,7,12),a=r(2,1,3),b=r(5,2,d-a-1),e=choose(12,8,10,14,16,18),k=r(11,e/2+1,e-1)
 put(8,[
 sumFrac(1,[[a,d],[b,d]]),sumFrac(1,[[k,e],[e/2-k,e]]),
 sumFrac(1,choose([[2,5],[1,3]],[[1,4],[2,5]],[[3,8],[1,3]],[[2,7],[1,4]],[[1,6],[3,5]])),
 sumFrac(2,choose([[5,6],[-3,8]],[[7,8],[-1,3]],[[3,4],[-2,5]],[[5,6],[-1,4]],[[4,5],[-3,10]])),
 sumFrac(2,choose([[7,10],[4,5]],[[5,6],[2,3]],[[7,8],[3,4]],[[9,10],[3,5]],[[3,4],[5,6]])),
 sumFrac(2,choose([[2,3],[1,6],[-3,4]],[[5,6],[1,3],[-1,2]],[[3,4],[2,3],[-5,6]],[[3,5],[1,2],[-3,4]],[[1,2],[1,6],[-1,4]]))
 ])}
 {
 let perc=[choose(40,20,60,80),choose(85,35,75,95,15),choose(4,8,12,6,2),choose(36,72,88,44,56),choose(65,45,55,25,5)]
 put(9,perc.map((p,i)=>{
    const given=[0,2,1,0,1][i],v=rat(p,100),decimal=p/100,g=gcd(p,100)
    const cells=[{name:'Fraction',kind:'fraction',answer:v},{name:'Decimal',kind:'decimal',answer:String(decimal)},{name:'Percentage',kind:'number',unit:'%',answer:String(p)}]
    const steps=[
     ['A hundred squares make one whole. Count the shaded part.',p+' out of 100 = '+p+'%'],
     ['Each square is one hundredth.',p+' ÷ 100 = '+decimal],
     ['Divide the top and bottom by '+g+' to simplify.',p+'/100 = '+v]
    ]
    if(given===0)steps.unshift(['Make the denominator 100. Multiply both numbers by '+g+'.',v+' = '+p+'/100'])
    if(given===1)steps.unshift(['Multiply the decimal by 100 to find the percentage.',decimal+' × 100 = '+p+'%'])
    return q(1,'Complete the two empty cells. Give the fraction in simplest form.','',v+' = '+decimal+' = '+p+'%',steps,{cells,given,fields:cells.filter((v,k)=>k!==given),diagram:['hundred',p],tip:'Check the place value. The two digits after the decimal point tell you how many hundredths you have.'})
 }))
 }
 {
 const a=choose(30,20,40,60,70),b=r(250,5,35)*(original?1:10),p=choose(15,25,35,45),cost=r(60,2,12)*(original?1:20),n=choose(25,20,50,40),k=r(12,3,n/2-1)*(original?1:2)
 put(10,[
 q(1,'Find '+a+'% of '+b+'.','',a*b/100,step(['Ten equal parts make 100%.', '10% of '+b+' = '+b+' ÷ 10 = '+b/10],['Take '+a/10+' of those parts.',a/10+' × '+b/10+' = '+a*b/100]),{diagram:['percent',a,b],tip:'Find one tenth of the whole first. Then count how many tenths you need.'}),
 q(2,'Find '+p+'% of €'+cost+'.','',p*cost/100,step(['Split the percentage into easy parts.',p+'% = '+(p-5)+'% + 5%'],['Find the tens. Halve 10% to get 5%.',(p-5)+'% = €'+(p-5)*cost/100+'     5% = €'+cost/20],['Add both amounts.','€'+(p-5)*cost/100+' + €'+cost/20+' = €'+p*cost/100]),{unit:'€',diagram:['percent',p,cost]}),
 q(2,'In a class of '+n+' students, '+k+' wear glasses. What percentage of the class wears glasses?','',100*k/n,step(['Put the part over the whole.',f(k,n)+' = '+k/n],['Turn the decimal into a percentage.',k/n+' × 100 = '+100*k/n+'%']),{unit:'%',diagram:['hundred',100*k/n]})
 ])}
 function product(points,values,of=false){
   const n=values.reduce((m,[a])=>m*a,1),d=values.reduce((m,[,b])=>m*b,1),answer=rat(n,d)
   let expr=values.map(([a,b])=>b===1?a:f(a,b)).join(of?' of ':' × ')+(of?' kg':'')
   const lines=[]
   if(values.some(([,b])=>b===1)){
    const whole=values.find(([,b])=>b===1)[0],[top,bot]=values.find(([,b])=>b!==1)
    if(whole%bot===0){
     lines.push(['Share the whole into '+bot+' equal groups.',whole+' ÷ '+bot+' = '+whole/bot],['Take '+top+(top===1?' group.':' groups.'),top+' × '+whole/bot+' = '+answer+(of?' kg':'')])
    }else lines.push(['Write the whole number over 1.',values.map(v=>f(...v)).join(' × ')])
   }
   if(lines.length!==2){
    lines.push(['Multiply the tops together and the bottoms together.',values.map(v=>v[0]).join(' × ')+' = '+n+'     '+values.map(v=>v[1]).join(' × ')+' = '+d])
    lines.push([gcd(n,d)>1?'Divide both by '+gcd(n,d)+' to simplify.':'Place the first product over the second.',f(n,d)+(gcd(n,d)>1?' = '+rat(n,d,true):'')])
    if(n>d&&n%d)lines.push(['Divide to find the whole number and remainder.',rat(n,d,true)+' = '+answer])
   }
   return q(points,simple,expr,answer,lines,{kind:'fraction',unit:of?'kg':'',diagram:['product',values],tip:'Multiply straight across, then reduce the fraction. You do not need common denominators here.'})
 }
 {
 put(11,[
 product(1,[[1,4],[r(28,4,12)*(original?1:4),1]]),
 product(1,[[r(3,1,4),5],[r(45,3,12)*(original?1:5),1]],true),
 product(1,choose([[6,1],[2,9]],[[5,1],[3,7]],[[4,1],[2,5]],[[8,1],[3,10]])),
 product(1,choose([[2,3],[4,7]],[[3,5],[2,7]],[[1,3],[2,5]],[[3,4],[3,5]])),
 product(2,choose([[5,8],[12,25]],[[4,9],[15,16]],[[3,8],[14,15]],[[7,10],[5,14]])),
 product(2,choose([[3,4],[10,21],[7,5]],[[2,3],[9,10],[5,6]],[[3,5],[10,9],[3,8]],[[5,6],[3,10],[4,7]]))
 ])}

 function convert([a,b,c],toMixed){
   const total=a*c+b,frac=f(total,c),mix=rat(total,c)
   return toMixed?q(1,'Write this as a mixed number in simplest form.',frac,mix,step(['Fit as many full groups of '+c+' as you can.',total+' ÷ '+c+' = '+a+' remainder '+b],['Keep the same denominator for the leftover pieces.',frac+' = '+mix]),{diagram:['mixed',a,b,c],kind:'mixed',tip:'Divide the numerator by the denominator. The remainder becomes the new numerator.'}):
    q(1,'Write this as an improper fraction in simplest form.',mix,frac,step(['Count the pieces inside all the whole units.',a+' × '+c+' = '+a*c],['Add the extra pieces.',a*c+' + '+b+' = '+total],['The size of each piece stays the same.',mix+' = '+frac]),{diagram:['mixed',a,b,c],kind:'improper',tip:'Each whole contains '+c+' pieces. Multiply before adding the extra pieces.'})
 }
 function mixed(v,w,op,walk=false){
  let [a,b,c]=v,[d,e,h]=w,u=a*c+b,t=d*h+e,l=c*h/gcd(c,h),left=u*l/c,right=t*l/h
  let n=op==='×'?u*t:op==='+'?left+right:left-right,den=op==='×'?c*h:l
  let final=rat(n,den),p1=rat(u,c),p2=rat(t,h)
  let steps=step(['Count every piece of the first number.',p1+' = ('+a+' × '+c+' + '+b+') ÷ '+c+' = '+f(u,c)],['Convert the second number too.',p2+' = ('+d+' × '+h+' + '+e+') ÷ '+h+' = '+f(t,h)])
  if(op==='×')steps.push(['Multiply tops and bottoms.',f(u,c)+' × '+f(t,h)+' = '+f(n,den)])
  else steps.push(['Use '+den+' as the common denominator.',f(u,c)+' '+op+' '+f(t,h)+' = '+f(left,l)+' '+op+' '+f(right,l)],['Keep the denominator. Work with the tops.',left+' '+op+' '+right+' = '+n])
  steps.push(['Simplify and count complete groups.',f(n,den)+' = '+final+(walk?' km':'')])
  return q(walk?3:2,walk?'Maria walks '+p1+' km from home to school, then '+p2+' km to the library. How far does she walk altogether? Give a mixed number.':simple,walk?'':p1+' '+op+' '+p2,final,steps,{kind:'mixed',unit:walk?'km':'',diagram:walk?['walk',p1,p2]:['mixed',a,b,c]})
 }
 put(12,[
 convert([r(3,2,6),choose(5,1),6],true),convert([r(4,2,7),choose(1,3),4],true),
 convert([r(3,1,7),r(2,1,4),5],false),convert([r(5,2,7),choose(1,5),6],false),
 mixed([r(2,1,5),1,3],[r(1,1,4),1,2],'+'),mixed([r(4,4,7),3,4],[r(2,1,3),5,6],'-'),
 mixed([r(1,1,4),1,2],[r(2,1,4),2,3],'×')
 ])
 put(13,[mixed([r(1,1,4),choose(3,1),4],[r(2,1,4),choose(2,1),3],'+',true)])
 {
 const [top,bot,count,bag]=choose([3,4,6,5],[2,3,5,4],[3,5,7,5],[5,8,4,4],[3,4,5,6],[2,5,8,4],[3,8,6,3])
 const amount=top*count,used=rat(amount,bot),rem=rat(bag*bot-amount,bot),p='One cake needs '+f(top,bot)+' kg of flour. '
 put(14,[
 q(2,p+'How much flour do you need for '+count+' cakes? Give a mixed number.','',used,step(['Repeat the same fraction for each cake.',count+' × '+f(top,bot)+' = '+f(amount,bot)],['Each group of '+bot+' pieces makes a kilogram.',amount+' ÷ '+bot+' = '+Math.floor(amount/bot)+' remainder '+amount%bot],['Write the leftover pieces in simplest form.',f(amount,bot)+' = '+used+' kg']),{unit:'kg',kind:'mixed',diagram:['cake',top,bot,count],tip:'Multiply the amount for one cake by the number of cakes.'}),
 q(2,p+'Nikos starts with '+bag+' kg. How much is left after '+count+' cakes? Give your answer in simplest form.','',rem,step(['First find the amount used.',count+' × '+f(top,bot)+' = '+f(amount,bot)+' kg'],['Write all the flour in the same size pieces.',bag+' kg = '+f(bag*bot,bot)+' kg'],['Subtract and simplify.',f(bag*bot,bot)+' - '+f(amount,bot)+' = '+rem+' kg']),{unit:'kg',kind:'mixed',diagram:['cake',top,bot,count],tip:'The answer is what remains in the bag. Subtract the amount used from the starting amount.'})
 ])}
 {
 const n=r(120,3,15)*(original?1:20),p=choose(25,15,20,30,35),a=choose(2,1,3),blue=n*a/5,red=n*p/100,white=n-blue-red
 put(15,[q(3,'A shop has '+n+' T-shirts. '+a+'/5 of them are blue and '+p+'% of them are red. The rest are white. How many are white?','',white,step(['Find the blue group using the full total.',n+' ÷ 5 × '+a+' = '+blue],['The red group is a percentage of the same total.',n+' × '+p+'/100 = '+red],['Take both groups away.',n+' - '+blue+' - '+red+' = '+white],['Check that every shirt is counted once.',blue+' + '+red+' + '+white+' = '+n]),{diagram:['shirts',a*20,p],tip:'Use the original number of shirts for both colours. Then subtract both groups.'})])
 }
 {
 const a=r(1,1,5),b=r(4,2,6),x=r(3,3,9),sum=a+b,formula='6x + '+sum,diagram=['tri',a,b]
 put(16,[
 alg(2,'Write a simplified expression for the perimeter of this triangle.','',formula,step(['Add the three side lengths.','(2x + '+a+') + (x + '+b+') + 3x'],['Remember that x means 1x.','2x + x + 3x = 6x'],['Add the plain numbers.',a+' + '+b+' = '+sum],['Put the two groups together.','P = '+formula]),{diagram,prefix:'P'}),
 q(1,'Find the perimeter when x = '+x+'.','',6*x+sum,step(['Add the sides and collect the x terms.','P = '+formula],['Replace x with '+x+'.','6 × '+x+' + '+sum+' = '+(6*x+sum)+' cm'],['Check by adding the actual side lengths.',2*x+a+' + '+(x+b)+' + '+3*x+' = '+(6*x+sum)+' cm']),{diagram,unit:'cm',tip:'Add all three sides. Each x has the same value.'})
 ])}
 return out
}

