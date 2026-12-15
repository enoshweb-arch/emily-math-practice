import {math,esc} from './maths.js?v=8'
import {icon} from './art.js?v=4'

// Each guide has a question and short explanations paired with the maths.
// Square brackets mark the part to notice in each calculation.
const addFractions=['How do you add or subtract halves and thirds?',
 ['Match the piece sizes','Sixths work because 6 is a multiple of both 2 and 3.','1/2 = [3/6]     1/3 = [2/6]'],
 ['Add the pieces','Count the sixths. The size stays the same.','3/6 + 2/6 = [5/6]'],
 ['Subtract the pieces','To find the difference, take away two sixths.','3/6 − 2/6 = [1/6]']]
const convert=['What does 3/5 look like in three different forms?',
 ['Fraction','Imagine colouring three of five equal pieces. Split each piece into 20 smaller pieces.','3/5 = [60/100]'],
 ['Decimal','The fraction bar means divide. Divide the top number by the bottom one.','3 ÷ 5 = [0.6]'],
 ['Percentage','Per cent means out of 100. Multiply the decimal by 100 to find the percentage.','0.6 × 100 = 60     0.6 = [60%]'],
 ['Going back','Divide by 100 to get a decimal, or write a fraction over 100 and simplify.','80% = 0.8 = 80/100 = [4/5]']]
const first={
 1:['Which terms can you combine? What if a = 2?',
  ['Add matching terms','Count how many copies of the same letter you have. A letter on its own counts as one.','4a + 7a = [11a]','11 × 2 = [22]'],
  ['Keep different terms separate','Match the letter and its power. A square and a single copy have different meanings.','5x + 3y − 2x = [3x + 3y]','6n² + 2n − 4n² = [2n² + 2n]'],
  ['Multiply','Multiply the numbers. Two matching letters multiplied together make a square.','2p × 5p = [10p²]','2p × 5q = [10pq]']],
 2:['How do you turn a sentence into maths? Try n = 6.',
  ['More than','Start with n and add the extra amount.','7 more than n → n + 7','6 + 7 = [13]'],
  ['Twice','Two copies of the same number mean multiply by 2.','2n = 2 × 6 = [12]'],
  ['Less than','For “3 less than twice n”, double n first. Take 3 away from that result.','2n − 3 = 12 − 3 = [9]'],
  ['Half','Share the number between two equal groups.','n ÷ 2 = 6 ÷ 2 = [3]']],
 3:['A car travels 120 km in 2 hours. What is its speed?',
  ['Choose the formula','Speed tells us how far the car travels in one hour, on average.','Speed = distance ÷ time','120 km in 2 hours'],
  ['Replace the letters','Put 120 in place of d and 2 in place of t.','s = d ÷ t = [120 ÷ 2]'],
  ['Calculate and check','Use kilometres per hour. Multiplying by the time should give the original distance.','s = [60 km/h]','60 × 2 = 120 km']],
 4:['What happens when a = 3 and b = −2?',
  ['Replace every letter','Put brackets around a negative value so you keep its sign.','4a + b = 4 × 3 + (−2) = [10]'],
  ['Multiply neighbours','Two letters next to each other mean multiply.','ab = 3 × (−2) = [−6]'],
  ['Use the whole value','Squaring means multiplying the value by itself.','b² = (−2) × (−2) = [4]']],
 5:['A taxi charges €3 to start and €2 per kilometre. What does 4 km cost?',
  ['Find what repeats','The €2 charge applies to every kilometre. Let k be the distance in kilometres.','2 × k = [2k]'],
  ['Add the fixed fee','You pay the starting charge once. C stands for the cost in euros.','C = [3 + 2k]'],
  ['Test your formula','For 4 km, substitute 4 for k and multiply first.','3 + 2 × 4 = 3 + 8 = [€11]']],
 6:['What does 3(x + 4) mean?',
  ['Make three copies','Each copy contains an x and a 4.','(x + 4) + (x + 4) + (x + 4)'],
  ['Multiply every term','The 3 outside multiplies both terms inside. Try x = 2.','3 × x + 3 × 4 = [3x + 12]','3 × 2 + 12 = [18]'],
  ['Keep the sign','With a negative factor, multiply both signs too.','−3(x − 4) = [−3x + 12]'],
  ['Collect matching terms','After expanding, you can combine terms with the same letter and power.','3(x + 4) + 2x = [5x + 12]']],
 7:['A rectangle measures 6 cm by 4 cm. What do we measure?',
  ['Area is the space inside','Imagine four rows of six square tiles. Multiply the length by the width.','6 × 4 = [24 cm²]'],
  ['Perimeter is the distance around','Trace all four edges once. Use centimetres for lengths.','6 + 4 + 6 + 4 = [20 cm]'],
  ['Try a letter','If the length is x + 2, replace x with 4. The width is still 4 cm.','A = 4(x + 2) = 4 × 6 = [24 cm²]']],
 8:addFractions,
 9:convert,
 10:['How do you find a percentage or an amount?',
  ['Name the whole','All 60 tickets together are 100%. Divide by 100 to find one per cent.','60 ÷ 100 = [0.6]'],
  ['Find a part','To take 15% of 60, count 15 of those one per cent shares.','0.6 × 15 = [9 tickets]'],
  ['Find the percentage','If 9 of 60 tickets sold, divide the part by the whole and multiply by 100.','9 ÷ 60 = 0.15','0.15 × 100 = 15     0.15 = [15%]']],
 11:['How much is 3/5 of 45 kg?',
  ['Find one share','The denominator tells you to split 45 kg into five equal parts.','45 ÷ 5 = [9 kg]'],
  ['Count the shares','The numerator tells you to take three of those parts.','3 × 9 = [27 kg]'],
  ['Try two fractions','“Of” means multiply. Multiply the tops and the bottoms, then simplify.','2/3 × 3/4 = 6/12 = [1/2]']],
 12:['How many quarters are in 2 3/4?',
  ['Count whole units','Each whole contains four quarters. Two wholes contain eight.','2 × 4 = [8 quarters]'],
  ['Make one fraction','Add the extra three quarters. The pieces are still quarters.','8 + 3 = 11','2 3/4 = [11/4]'],
  ['Go back to a mixed number','Divide 11 by 4. Two full groups fit, with three pieces left.','11 ÷ 4 = 2 remainder 3','11/4 = [2 3/4]']],
 13:['You walk 1 3/4 km, then 2 2/3 km. How far altogether?',
  ['Count the full kilometres','Both distances belong to the same journey, so add them.','1 + 2 = [3 km]'],
  ['Match the fractions','Use twelfths so all the pieces have the same size.','3/4 + 2/3 = 9/12 + 8/12 = [17/12]'],
  ['Take out the extra whole','Twelve twelfths make one more kilometre.','17/12 = 1 5/12','3 + 1 5/12 = [4 5/12 km]']],
 14:['One cake uses 3/4 kg of flour. How much is left from 5 kg after 6 cakes?',
  ['Count the quarters','Six cakes use six lots of three quarters.','6 × 3/4 = [18/4 kg]'],
  ['Write the starting amount in quarters','Every kilogram contains four quarters.','5 × 4 = 20 quarters'],
  ['Subtract what you used','Find the difference between the starting amount and the flour used.','20/4 − 18/4 = 2/4 = [1/2 kg]']],
 15:['Of 120 shirts, 2/5 are blue and 25% are red. The rest are white. How many are white?',
  ['Count the blue shirts','Split all 120 shirts into five groups and take two.','120 ÷ 5 × 2 = [48]'],
  ['Count the red shirts','The percentage also refers to all 120 shirts. A quarter is 25%.','120 ÷ 4 = [30]'],
  ['Find the rest','Take both known groups away from 120. Check by adding all three groups.','120 − 48 − 30 = [42 white shirts]','48 + 30 + 42 = 120']],
 16:['A triangle has sides x, x + 2 and 2x cm. What is its perimeter when x = 3?',
  ['Add the three sides','The perimeter goes all the way around. Include each side once.','P = x + (x + 2) + 2x'],
  ['Collect the letters','A single x counts as one. Keep the extra 2.','P = [4x + 2]'],
  ['Substitute and check','The actual side lengths are 3, 5 and 6 cm.','4 × 3 + 2 = [14 cm]','3 + 5 + 6 = [14 cm]']]
}

const second={
 3:['What is the highest common factor (HCF) of 20 and 36?',
  ['Break each number into primes','A factor divides a number exactly. Keep breaking the numbers down until only primes remain.','20 = [2 × 2] × 5','36 = [2 × 2] × 3 × 3'],
  ['Match the common factors','Pair each 2 in the first row with a 2 in the second row. Count each pair once.','HCF = 2 × 2 = [4]'],
  ['Check both numbers','The HCF divides both numbers exactly. The results share no factor greater than 1.','20 ÷ 4 = 5     36 ÷ 4 = 9']],
 4:['What is the lowest common multiple (LCM) of 6 and 8?',
  ['Count in sixes','Multiples are the numbers you land on when you count in equal jumps.','6, 12, 18, [24], 30, 36'],
  ['Count in eights','Find the first positive number in both lists.','8, 16, [24], 32, 40'],
  ['Check both times tables','Both 6 and 8 fit exactly into 24. No smaller positive number works for both.','6 × 4 = 8 × 3 = [24]'],
  ['For larger numbers','Use prime factors. Take as many copies of each prime as either number needs.','6 = 2 × 3     8 = 2 × 2 × 2','2 × 2 × 2 × 3 = [24]']],
 5:['A class has 30 pupils. Of the 18 who chose art, 7 are boys. How many are girls?',
  ['Read one column','The total at the bottom of the art column includes boys and girls.','7 + ? = 18'],
  ['Fill one gap','Take the known group away from the column total.','18 − 7 = [11 girls]'],
  ['Check the total','The other 12 pupils chose music. Add the two column totals to check the full class.','7 + 11 = 18','18 + 12 = [30 pupils]']],
 7:['23 boys and 19 girls visit London. How do you draw a dual bar chart?',
  ['Use one scale','If a large step is 5, use five small steps of 1 between the big marks.','0, 5, 10, 15, 20, 25'],
  ['Draw two bars side by side','Both bars start at zero. Put the boys’ bar three small steps above 20 and the girls’ bar one below it.','Boys [23]     Girls [19]'],
  ['Label and compare','Write London below the pair and give each group a colour in the key. Subtract the heights to compare.','23 − 19 = [4 more boys]']],
 8:['Drama has 13 boys and 19 girls. How tall is the composite bar?',
  ['Draw the bottom section','A composite chart stacks both groups in one bar. Start the boys’ section at zero.','0 → [13]'],
  ['Stack the next group','Start the girls’ section at 13. Add 19 to find the top of the bar.','13 + 19 = [32 pupils]'],
  ['Read a section','The top mark shows the total. Subtract the bottom section to find the girls’ section alone.','32 − 13 = [19 girls]']],
 9:['Paula and Rose run for five days. How far behind is Paula?',
  ['Compare one day','On Monday, Rose runs 6 miles and Paula runs 3. Use the key to read the correct bars.','6 − 3 = [3 miles on Monday]'],
  ['Add each runner’s week','Put Rose’s missing 6 miles on Thursday before adding. Keep the two runners separate.','Paula   3 + 5 + 6 + 7 + 4 = [25]','Rose    6 + 4 + 6 + 6 + 8 = [30]'],
  ['Compare the totals','Rose rests on Saturday. Paula needs the gap between the two weekly totals to catch up.','30 − 25 = [5 miles on Saturday]']],
 10:['The shop had 42, 47, 3, 36, 40 and 31 customers. How do we show the week?',
  ['Plot in time order','Give each day equal space. Plot Wednesday just above zero because it had only three customers.','Mon 42 → Tue 47 → [Wed 3]'],
  ['Join and read the peaks','Join neighbouring points. The highest point is above Tuesday.','Busiest day = [Tuesday, 47]'],
  ['Add every day','Include low points too. Count each of the six days once.','42 + 47 + 3 + 36 + 40 + 31','= [199 customers]']],
 11:['How can you estimate √79 to one decimal place?',
  ['Find nearby squares','We want the positive number that gives 79 when multiplied by itself. Start with whole numbers.','8² = 64     9² = 81','8 < √79 < 9'],
  ['Try tenths','Square nearby tenths. The answer lies between 8.8 and 8.9.','8.8² = 77.44     8.9² = 79.21'],
  ['Check the halfway point','8.85 squared is below 79, so the root is above 8.85. Round up to 8.9.','8.85² = 78.3225','√79 ≈ [8.9]']],
 12:['How do you simplify 8a − 3a + 2b − 4b?',
  ['Match the letters','Collect the a terms together and the b terms together. The sign moves with its term.','8a − 3a = [5a]','2b − 4b = [−2b]'],
  ['Write the result','Keep the two kinds of terms separate. Check by trying a = 2 and b = 1.','[5a − 2b] = 10 − 2 = 8'],
  ['Multiplication uses powers','Multiply the numbers and count the copies of the letter. Three copies give a cube.','2p × 2p × 3p = [12p³]'],
  ['Division cancels factors','Divide 36 by 3. The letter stays because you are dividing by a number.','36k ÷ 3 = [12k]']],
 13:['What is 10r − 2q + p when p = 5, q = 6 and r = 9?',
  ['Replace each letter','A number beside a letter means multiply.','10 × 9 − 2 × 6 + 5'],
  ['Multiply before adding','Work out both products, then read the remaining signs from left to right.','90 − 12 + 5 = [83]'],
  ['Watch for powers','If you see p², multiply p by itself before subtracting r.','5 × 5 − 9 = [16]']],
 14:['Find P = n(10 + m) ÷ 2 when n = 4 and m = 2.',
  ['Put in the numbers','Replace n and m. The 4 beside the brackets multiplies the whole sum.','P = 4 × (10 + 2) ÷ 2'],
  ['Start inside the brackets','Add 10 and 2, then multiply by 4.','10 + 2 = [12]','4 × 12 = [48]'],
  ['Divide the whole top','The fraction bar puts the entire expression above 2. Halve the total.','48 ÷ 2 = [24]']],
 15:['Why are 14/28 and 1/2 the same amount?',
  ['Find a common factor','Look for a number that divides the top and bottom exactly. Here the largest one is 14.','14 = 1 × 14     28 = 2 × 14'],
  ['Divide both parts','Each group has 14 pieces. You have one of the two groups.','14 ÷ 14 = 1     28 ÷ 14 = 2'],
  ['Check the value','You can multiply the top and bottom by 14 to return to the original fraction.','14/28 = [1/2]']],
 16:addFractions,
 17:['How many whole units are in 13/5?',
  ['Make full groups','Five fifths make one whole. Two groups of five fit into 13.','13 ÷ 5 = [2 remainder 3]'],
  ['Keep the leftover pieces','There are three fifths left. The pieces are still fifths.','13/5 = 10/5 + 3/5 = [2 3/5]'],
  ['Check by counting fifths','Count the pieces in both whole units and add the three extra pieces.','2 × 5 + 3 = [13]']],
 18:['How do you turn 4 2/3 into a single fraction?',
  ['Count the thirds in the wholes','There are three thirds in each whole.','4 × 3 = [12 thirds]'],
  ['Add the spare thirds','Include the two extra pieces from the mixed number.','12 + 2 = [14 thirds]'],
  ['Keep the denominator','We counted thirds all the way through, so the bottom number stays 3.','4 2/3 = [14/3]']],
 19:['How do you multiply 3/15 by 5/9?',
  ['Simplify a factor','Divide both parts of the first fraction by 3.','3/15 = [1/5]'],
  ['Multiply across','Multiply the two top numbers and the two bottom numbers.','1/5 × 5/9 = [5/45]'],
  ['Reduce the result','Both parts divide by 5.','5/45 = [1/9]'],
  ['If you see a mixed number','Turn it into one fraction first, then multiply as usual.','5 × 2 2/3 = 5 × 8/3 = [13 1/3]']],
 20:convert,
 21:['How do you find part of an amount?',
  ['Read the bottom number','For 5/7 of 42 km, divide 42 into seven equal parts.','42 ÷ 7 = [6 km]'],
  ['Read the top number','Take five of the seven parts. The same idea works with hours in a day.','5 × 6 = [30 km]','3/4 of 24 hours = [18 hours]'],
  ['Use 100 for percentages','For 70% of 1,500 litres, divide by 100 and take 70 shares.','1500 ÷ 100 × 70 = [1050 litres]']],
 22:['How do you expand −3y(y − 3)?',
  ['Multiply the first term','Multiply the outside factor by y. Multiplying y by itself gives a square.','−3y × y = [−3y²]'],
  ['Multiply the second term','Carry both minus signs. A negative times a negative is positive.','−3y × (−3) = [+9y]'],
  ['Combine and check','The result is −3y² + 9y. Try y = 2 in both forms.','−6 × (2 − 3) = [6]','−3 × 4 + 9 × 2 = [6]']],
 23:['Cut 6 1/2 cm from 20 9/10 cm. What length remains?',
  ['Match the pieces','One half is five tenths. Both lengths can now be measured in tenths.','6 1/2 = [6 5/10]'],
  ['Subtract the cut piece','Subtract the whole centimetres and the fractional parts.','20 − 6 = [14]','9/10 − 5/10 = [4/10]'],
  ['Simplify','Divide the top and bottom of the fraction by 2.','14 4/10 = [14 2/5 cm]']],
 24:['Two thirds of a class have phones. Two fifths of that group also have tablets. What fraction have both?',
  ['Choose a class size','Imagine 15 pupils. This works because 15 divides evenly by 3 and 5.','2/3 of 15 = [10 with phones]'],
  ['Use the smaller group','Take two fifths of the ten phone owners.','2/5 of 10 = [4 with both]'],
  ['Return to the whole class','Four out of the original 15 have both. Multiplying the fractions gives the same answer.','2/3 × 2/5 = [4/15]']],
 25:['There are 36 pupils. One third are boys. How many boys and girls are there?',
  ['Find one third','Divide the whole class into three equal groups. One group is the boys.','36 ÷ 3 = [12 boys]'],
  ['Find the rest','Take the boys away from the total to count the girls.','36 − 12 = [24 girls]'],
  ['Check the class size','Both groups together must make the original class.','12 + 24 = [36 pupils]']],
 26:['How many sweets are in an average bag?',
  ['Count the bags','Frequency means how often a value appears. Here five rows describe twenty bags.','1 + 4 + 9 + 3 + 3 = [20 bags]'],
  ['Count the sweets in each group','Nine bags contain 25 sweets each. Multiply the number of sweets by the number of bags for each row.','23 × 1 = 23     24 × 4 = 96','25 × 9 = [225]','26 × 3 = 78     27 × 3 = 81'],
  ['Add the groups','Every bag is included in exactly one group.','23 + 96 + 225 + 78 + 81 = [503]'],
  ['Share the total equally','Divide by the number of bags. The average can be a decimal even when each bag holds whole sweets.','503 ÷ 20 = [25.15 sweets per bag]']]
}


function statistics(id){
 const weights=id===2, lengths=id===6
 const list=weights?[52,42,39,42,44,51]:lengths?[6,3,4,3,8]:[8,3,15,2,5,3]
 const ordered=list.slice().sort((x,y)=>x-y),n=list.length,last=n-1
 const mode=ordered.find((v,i)=>ordered[i+1]===v)
 const lo=Math.floor(last/2),hi=Math.ceil(last/2)
 const sum=list.reduce((s,v)=>s+v,0)
 const unit=weights?' kg':lengths?' letters':''
 const title=weights?'Six weights in kilograms':lengths?'Five word lengths in letters':'One list, four answers'
 const data=[
  ['Mode','Find the value that appears most often.',list,v=>v===mode,mode+' appears twice.','Mode = ['+mode+unit+']'],
  ['Median',lo===hi?'Put the numbers in order. Pick the middle one.':'Put the numbers in order. Take the middle value. If there are two, add them and divide by 2.',ordered,(_,i)=>i===lo||i===hi,lo===hi?'The third value is in the middle.':'The middle pair is '+ordered[lo]+' and '+ordered[hi]+'.',lo===hi?'Median = ['+ordered[lo]+unit+']':'('+ordered[lo]+' + '+ordered[hi]+') ÷ 2 = ['+((ordered[lo]+ordered[hi])/2)+unit+']'],
  ['Mean','Add all the values, including repeats. Divide by how many values there are.',list,()=>true,list.join(' + ')+' = '+sum,sum+' ÷ '+n+' = ['+sum/n+unit+']'],
  ['Range','To see how far apart the two ends are, subtract the smallest value from the largest.',ordered,(_,i)=>i===0||i===last,'Smallest '+ordered[0]+' • Largest '+ordered[last],ordered[last]+' − '+ordered[0]+' = ['+(ordered[last]-ordered[0])+unit+']']
 ]
 const chips=(values,on)=>'<span class="guideNumbers">'+values.map((v,i)=>'<span '+(on(v,i)?'class="selected"':'')+'>'+v+'</span>').join('')+'</span>'
 const rows=data.filter(([word])=>!lengths||word!=='Mean').map(([word,why,values,pick,note,sum])=>point(word,why,[sum],chips(values,pick),note)).join('')
 return panel(title,rows,true)
}
function equation(text){
 return text.split(/\[([^\]]+)\]/).map((part,i)=>i%2?'<mark>'+math(part)+'</mark>':math(part)).join('')
}
function point(label,why,lines,chips='',note=''){
 return `<li>
   <div class="guideText"><b>${esc(label)}</b><p>${math(why)}</p></div>
   ${chips}
   <div class="guideCalc">${note?'<small>'+esc(note)+'</small>':''}${lines.map(line=>'<div>'+equation(line)+'</div>').join('')}</div>
  </li>`
}
function panel(title,rows,stats=false){
 return `<section class="lessonGuide${stats?' statGuide':''}" aria-labelledby="guideHeading">
   <h2 id="guideHeading">${icon('bulb',22)}<span>${math(title)}</span></h2>
   <ul role="list">${rows}</ul>
  </section>`
}
export function guide(id,semester){
 if(semester&&[1,2,6].includes(id))return statistics(id)
 const [title,...rows]=(semester?second:first)[id]
 return panel(title,rows.map(([label,why,...lines])=>point(label,why,lines)).join(''))
}
export function fairShare(q){
 if(q.tally?.kind!=='mean')return ''
 const {count,item,box,sum,mean}=q.tally
 const whole=Math.floor(mean),rest=sum%count
 if(!rest)return ''
 return `<aside class="fairShare">
   <b>Why is the mean a decimal?</b>
   <p>Putting ${whole} ${item} in each ${box} uses ${whole*count}. That leaves ${rest} to share equally across all ${count}.</p>
   <div class="extraShare" aria-hidden="true">${Array.from({length:count},(_,i)=>'<i'+(i<rest?' class="taken"':'')+'></i>').join('')}</div>
   <strong>${whole} + ${math(rest+'/'+count)} = ${whole} + ${rest/count} = ${mean}</strong>
  </aside>`
}
