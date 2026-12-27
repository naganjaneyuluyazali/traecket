import {useEffect,useState} from 'react';
import type {Topic} from './types';

type Question={prompt:string;options?:[string,string,string,string];answer:number|string;type?:'number';explanation:string};
const banks:Record<string,Question[]>={
'Number: integers, fractions and decimals':[
{prompt:'What is -7 + 12?',options:['-19','-5','5','19'],answer:2,explanation:'Starting at -7 and moving 12 places right gives 5.'},
{prompt:'Write 0.375 as a fraction in its simplest form.',options:['3/8','3/5','375/1000','5/8'],answer:0,explanation:'0.375 = 375/1000 = 3/8 after simplifying.'},
{prompt:'Calculate 3/4 + 2/3.',options:['5/7','17/12','13/12','1/12'],answer:1,explanation:'Use denominator 12: 9/12 + 8/12 = 17/12.'},
{prompt:'What is 15% of 240?',type:'number',answer:'36',explanation:'10% is 24 and 5% is 12, so 15% is 36.'},
{prompt:'Evaluate 2.4 × 0.5.',type:'number',answer:'1.2',explanation:'Multiplying by 0.5 is the same as halving.'},
{prompt:'Which is the greatest number?',options:['-0.4','-1/2','-0.45','-0.6'],answer:0,explanation:'-0.4 is closest to zero, so it is greatest.'},
{prompt:'Find the highest common factor of 24 and 36.',type:'number',answer:'12',explanation:'12 is the greatest number that divides both 24 and 36.'},
{prompt:'Write 84 as a product of prime factors.',options:['2² × 3 × 7','2 × 3 × 14','2³ × 3 × 7','2² × 21'],answer:0,explanation:'84 = 2 × 2 × 3 × 7.'},
{prompt:'Round 0.006784 to 2 significant figures.',options:['0.0067','0.0068','0.0070','0.00678'],answer:1,explanation:'The first two significant digits are 6 and 7; the next digit is 8, so round up.'},
{prompt:'A jacket costs £80 and is reduced by 25%. What is its sale price in pounds?',type:'number',answer:'60',explanation:'25% of £80 is £20; £80 − £20 = £60.'}
],
'Ratio, proportion and rates of change':[
{prompt:'Simplify the ratio 18:24.',options:['2:3','3:4','4:3','6:8'],answer:1,explanation:'Divide both parts by their highest common factor, 6.'},
{prompt:'Share £60 in the ratio 2:3. What is the larger share in pounds?',type:'number',answer:'36',explanation:'There are 5 parts; each is £12. The larger share is 3 × £12 = £36.'},
{prompt:'If 5 pens cost £3, how much do 8 pens cost at the same rate in pounds?',type:'number',answer:'4.8',explanation:'One pen costs £0.60, so 8 cost £4.80.'},
{prompt:'A map scale is 1:50,000. What real distance is 4 cm on the map?',options:['200 m','500 m','2 km','20 km'],answer:2,explanation:'4 × 50,000 cm = 200,000 cm = 2 km.'},
{prompt:'Increase 120 by 15%.',type:'number',answer:'138',explanation:'15% of 120 is 18; 120 + 18 = 138.'},
{prompt:'A value falls from 80 to 60. What is the percentage decrease?',options:['20%','25%','30%','33⅓%'],answer:1,explanation:'The decrease is 20; 20/80 × 100 = 25%.'},
{prompt:'y is directly proportional to x. When x = 4, y = 14. Find y when x = 10.',options:['28','30','35','40'],answer:2,explanation:'y = kx, so k = 14/4 = 3.5 and y = 35.'},
{prompt:'A car travels 150 km in 2.5 hours. Find its average speed in km/h.',type:'number',answer:'60',explanation:'Speed = distance ÷ time = 150 ÷ 2.5 = 60 km/h.'},
{prompt:'If 6 workers take 10 days, how long would 12 workers take at the same rate?',options:['3 days','5 days','10 days','20 days'],answer:1,explanation:'Workers and time are inversely proportional: doubling workers halves the time.'},
{prompt:'A recipe for 4 people uses 300 g of flour. How much is needed for 10 people?',options:['600 g','650 g','700 g','750 g'],answer:3,explanation:'Scale factor is 10/4 = 2.5; 300 × 2.5 = 750 g.'}
],
'Algebra: expressions and equations':[
{prompt:'Simplify 5x + 3x − 2.',options:['8x − 2','8x − 2x','6x','8x + 2'],answer:0,explanation:'Collect like terms: 5x + 3x = 8x.'},
{prompt:'Expand 3(2x − 5).',options:['6x − 5','6x − 15','5x − 15','6x + 15'],answer:1,explanation:'Multiply each term inside the bracket by 3.'},
{prompt:'Solve 4x + 7 = 23. Enter the value of x.',type:'number',answer:'4',explanation:'Subtract 7 to get 4x = 16, then divide by 4.'},
{prompt:'Factorise 6x + 18.',options:['6(x + 3)','3(2x + 18)','6(x + 18)','2(3x + 8)'],answer:0,explanation:'The highest common factor is 6.'},
{prompt:'Find the value of 2a² when a = 3.',type:'number',answer:'18',explanation:'2 × 3² = 2 × 9 = 18.'},
{prompt:'Solve 3(x − 2) = 15. Enter the value of x.',type:'number',answer:'7',explanation:'Divide by 3: x − 2 = 5, so x = 7.'},
{prompt:'Expand and simplify (x + 3)(x + 2).',options:['x² + 5x + 6','x² + 6x + 5','x² + x + 6','x² + 5'],answer:0,explanation:'Multiply out: x² + 2x + 3x + 6.'},
{prompt:'Solve x² = 49.',options:['x = 7 only','x = −7 only','x = ±7','x = 24.5'],answer:2,explanation:'Both 7² and (−7)² equal 49.'},
{prompt:'Make x the subject of y = 3x + 8.',options:['x = (y + 8)/3','x = (y − 8)/3','x = 3y − 8','x = y/3 + 8'],answer:1,explanation:'Subtract 8, then divide both sides by 3.'},
{prompt:'Solve the simultaneous equations x + y = 9 and x − y = 3. Enter the value of x.',type:'number',answer:'6',explanation:'Adding the equations gives 2x = 12, so x = 6.'},
{prompt:'Solve simultaneously: x + y = 9 and x − y = 3.',options:['x = 3, y = 6','x = 6, y = 3','x = 5, y = 4','x = 7, y = 2'],answer:1,explanation:'Adding the equations gives 2x = 12, so x = 6 and y = 3.'}
],
'Graphs and coordinates':[
{prompt:'What is the gradient of the line through (0, 2) and (3, 8)?',options:['2','3','6','10'],answer:0,explanation:'Gradient = change in y ÷ change in x = 6 ÷ 3 = 2.'},
{prompt:'Which point lies on y = 2x + 1?',options:['(2, 4)','(3, 7)','(1, 1)','(0, 0)'],answer:1,explanation:'When x = 3, y = 2(3) + 1 = 7.'},
{prompt:'What is the y-intercept of y = 5x − 4?',options:['5','4','−4','−5'],answer:2,explanation:'The y-intercept is the constant term, −4.'},
{prompt:'A straight line has gradient −3. What happens as x increases?',options:['y increases','y decreases','y stays constant','The line is vertical'],answer:1,explanation:'A negative gradient means the line slopes down from left to right.'},
{prompt:'What is the midpoint of (2, 4) and (8, 10)?',options:['(4, 7)','(5, 6)','(5, 7)','(6, 8)'],answer:2,explanation:'Average the x-coordinates and y-coordinates: (5, 7).'},
{prompt:'Which equation represents a horizontal line through y = 6?',options:['x = 6','y = 6','y = 6x','x + y = 6'],answer:1,explanation:'Every point on a horizontal line has the same y-coordinate.'},
{prompt:'What is the gradient of y = 4x + 9?',options:['4','9','13','−4'],answer:0,explanation:'In y = mx + c, the coefficient m is the gradient.'},
{prompt:'Where do y = x + 2 and y = 5 − x intersect?',options:['(1, 3)','(2, 4)','(3, 1)','(0, 5)'],answer:0,explanation:'Set x + 2 = 5 − x, giving x = 1 and y = 3.'},
{prompt:'What is the equation of a line with gradient 3 through the origin?',options:['y = x + 3','y = 3x','y = 3','x = 3y'],answer:1,explanation:'A line through the origin has intercept 0, so y = 3x.'},
{prompt:'For y = x², what is y when x = −4?',options:['−16','−8','8','16'],answer:3,explanation:'Squaring a negative number gives a positive result: (−4)² = 16.'}
],
'Geometry and measures':[
{prompt:'What is the sum of the interior angles of a triangle in degrees?',type:'number',answer:'180',explanation:'Angles in any triangle add up to 180°.'},
{prompt:'Two angles on a straight line are (x) and 65°. Find x.',options:['25°','65°','115°','125°'],answer:2,explanation:'Angles on a straight line add to 180°, so x = 115°.'},
{prompt:'Find the area of a triangle with base 10 cm and height 6 cm in cm².',type:'number',answer:'30',explanation:'Area = ½ × base × perpendicular height = 30 cm².'},
{prompt:'A circle has radius 5 cm. What is its circumference?',options:['5π cm','10π cm','20π cm','25π cm'],answer:1,explanation:'Circumference = 2πr = 10π cm.'},
{prompt:'Find the volume of a cuboid measuring 3 cm × 4 cm × 5 cm in cm³.',type:'number',answer:'60',explanation:'Volume = length × width × height = 60 cm³.'},
{prompt:'A right-angled triangle has shorter sides 6 cm and 8 cm. Find the hypotenuse in cm.',type:'number',answer:'10',explanation:'Pythagoras: c² = 6² + 8² = 100, so c = 10.'},
{prompt:'What is the size of each interior angle in a regular hexagon?',options:['90°','108°','120°','135°'],answer:2,explanation:'(6 − 2) × 180° ÷ 6 = 120°.'},
{prompt:'Enlarge a shape by scale factor 3. What happens to its area?',options:['It triples','It increases by 6','It increases by 9 times','It stays the same'],answer:2,explanation:'Area scale factor is the square of the length scale factor: 3² = 9.'},
{prompt:'A sector has radius 4 cm and angle 90°. What fraction of the full circle is it?',options:['1/2','1/3','1/4','1/8'],answer:2,explanation:'90° is one quarter of 360°.'},
{prompt:'A bearing is measured clockwise from which direction?',options:['South','East','West','North'],answer:3,explanation:'Bearings are measured clockwise from north and written using three digits.'}
],
'Probability':[
{prompt:'A fair six-sided die is rolled. What is the probability of a 4?',options:['1/2','1/3','1/6','1/4'],answer:2,explanation:'There is one favourable outcome out of six equally likely outcomes.'},
{prompt:'What is the probability of an impossible event?',type:'number',answer:'0',explanation:'An impossible event has probability zero.'},
{prompt:'A bag has 3 red and 5 blue counters. Find P(red).',options:['3/5','3/8','5/8','1/3'],answer:1,explanation:'There are 3 red counters out of 8 counters in total.'},
{prompt:'A coin is flipped twice. What is the probability of two heads? Give your answer as a decimal.',type:'number',answer:'0.25',explanation:'The outcomes are HH, HT, TH and TT; one of four is HH.'},
{prompt:'If P(A) = 0.35, find P(not A).',type:'number',answer:'0.65',explanation:'Complementary probabilities add to 1: 1 − 0.35 = 0.65.'},
{prompt:'A spinner has 8 equal sections, 3 green. What is P(not green)? Give your answer as a decimal.',type:'number',answer:'0.625',explanation:'Five of the eight sections are not green.'},
{prompt:'Events A and B are independent. P(A)=0.4 and P(B)=0.5. Find P(A and B).',options:['0.1','0.2','0.4','0.9'],answer:1,explanation:'For independent events, multiply: 0.4 × 0.5 = 0.2.'},
{prompt:'A number is chosen from 1 to 10. What is the probability it is prime?',options:['2/5','1/2','3/5','7/10'],answer:0,explanation:'The primes are 2, 3, 5 and 7: four out of ten, or 2/5.'},
{prompt:'Two fair dice are rolled. How many equally likely outcomes are there?',options:['12','18','30','36'],answer:3,explanation:'Each die has 6 outcomes, so 6 × 6 = 36 pairs.'},
{prompt:'A test has sensitivity not relevant; instead, a bag has 4 white and 6 black counters. One is picked and replaced, then another is picked. Find P(two white).',options:['4/25','2/5','8/25','16/25'],answer:0,explanation:'With replacement the probability is 4/10 × 4/10 = 16/100 = 4/25.'}
],
'Statistics':[
{prompt:'Find the mean of 3, 5, 7 and 9.',type:'number',answer:'6',explanation:'The total is 24; divide by 4 to get 6.'},
{prompt:'Find the median of 2, 8, 4, 10, 6.',options:['4','6','8','10'],answer:1,explanation:'In order: 2, 4, 6, 8, 10. The middle value is 6.'},
{prompt:'Find the mode of 1, 2, 2, 3, 4, 2, 5.',options:['1','2','3','5'],answer:1,explanation:'2 occurs most often.'},
{prompt:'Find the range of 12, 5, 19, 8 and 14.',type:'number',answer:'14',explanation:'Range = highest − lowest = 19 − 5 = 14.'},
{prompt:'Which average is usually most affected by an extreme outlier?',options:['Mean','Median','Mode','All equally'],answer:0,explanation:'The mean uses every value, so an extreme value can pull it up or down.'},
{prompt:'A frequency table has values 1, 2, 3 with frequencies 2, 4, 4. How many data values are there?',type:'number',answer:'10',explanation:'Add the frequencies: 2 + 4 + 4 = 10.'},
{prompt:'What does a positive correlation mean?',options:['As one variable increases, the other tends to increase','One variable causes the other','The variables are identical','There is no relationship'],answer:0,explanation:'Positive correlation describes variables tending to increase together; it does not prove causation.'},
{prompt:'In a pie chart, what angle represents 25% of the data in degrees?',type:'number',answer:'90',explanation:'25% of 360° is 90°.'},
{prompt:'The lower and upper quartiles are 12 and 28. Find the interquartile range.',options:['12','16','20','40'],answer:1,explanation:'IQR = upper quartile − lower quartile = 28 − 12 = 16.'},
{prompt:'A scatter graph shows points close to a downward-sloping line. What does this suggest?',options:['Strong positive correlation','Weak positive correlation','Strong negative correlation','No correlation'],answer:2,explanation:'Points close to a downward trend indicate strong negative correlation.'}
]
};

export default function MathsTopicQuestions({topic}:{topic:Topic}){
const questions=banks[topic.title];
const storageKey='traecket-maths-topic-progress-'+topic.id;
type SavedProgress={answers:Record<number,string|number>;checked:boolean;activeIndex:number};
function loadProgress():SavedProgress{
 try{
  const saved=localStorage.getItem(storageKey);
  if(saved){const parsed=JSON.parse(saved) as Partial<SavedProgress>;return {answers:parsed.answers??{},checked:parsed.checked??false,activeIndex:Math.max(0,Math.min(parsed.activeIndex??0,(questions?.length??1)-1))};}
 }catch{/* Ignore unavailable or invalid browser storage. */}
 return {answers:{},checked:false,activeIndex:0};
}
const [initialProgress]=useState(loadProgress);
const [answers,setAnswers]=useState<Record<number,string|number>>(initialProgress.answers);
const [checked,setChecked]=useState(initialProgress.checked);
const [activeIndex,setActiveIndex]=useState(initialProgress.activeIndex);
useEffect(()=>{
 try{localStorage.setItem(storageKey,JSON.stringify({answers,checked,activeIndex} satisfies SavedProgress));}catch{/* Keep the current session usable if storage is unavailable. */}
},[storageKey,answers,checked,activeIndex]);
if(!questions)return <div className="maths-practice-empty">Topic questions for this custom topic will be added soon.</div>;
const question=questions[activeIndex];
const isCorrect=(q:Question,value:string|number|undefined)=>q.type==='number'&&value!==undefined?Math.abs(Number(value)-Number(q.answer))<1e-9:q.type!=='number'&&value!==undefined?Number(value)===Number(q.answer):false;
const score=questions.reduce((sum,q,i)=>sum+(isCorrect(q,answers[i])?1:0),0);
const answered=Object.keys(answers).filter(i=>String(answers[Number(i)]).trim()!=='').length;
const chosen=answers[activeIndex];
const correct=isCorrect(question,chosen);
function reset(){setAnswers({});setChecked(false);setActiveIndex(0);}
return <section className="maths-practice daily-challenge" aria-label="Maths topic practice">
 <div className="challenge-head"><div><span className="eyebrow">GCSE MATHEMATICS · TOPIC PRACTICE</span><h2>{topic.title}</h2><p>Answer each question one at a time, just like the Daily Challenge.</p></div><div className="challenge-score"><b>{answered}/{questions.length}</b><small>answered</small></div></div>
 {checked&&<div className="challenge-result"><b>Topic result: {score}/{questions.length} correct</b><p>{score===questions.length?'Excellent work — every answer is correct.':'Review the explanations, then try the topic again.'}</p></div>}
 <div className="challenge-single-question">
  <div className="question-top"><span>QUESTION {activeIndex+1} OF {questions.length}</span><span>{Math.round((activeIndex+1)/questions.length*100)}% complete</span></div>
  <div className="question-progress"><i style={{width:((activeIndex+1)/questions.length*100)+'%'}}/></div>
  <h3>{question.prompt}</h3>
  {question.type==='number'?<div className="maths-number-answer"><label htmlFor={'maths-number-'+topic.id+'-'+activeIndex}>Your answer</label><input id={'maths-number-'+topic.id+'-'+activeIndex} type="text" inputMode="decimal" autoComplete="off" placeholder="Type your answer" value={String(chosen??'')} disabled={checked} onChange={event=>setAnswers(current=>({...current,[activeIndex]:event.target.value}))}/>{checked&&<small>{correct?'Correct':'Correct answer: '+question.answer}</small>}</div>:<div className="answer-options">{question.options?.map((option,index)=><label key={index} className={'answer-option '+(checked&&index===question.answer?'is-correct':'')+(checked&&chosen===String(index)&&!correct?' is-wrong':'')}>
   <input type="radio" name={'maths-topic-'+topic.id+'-'+activeIndex} checked={chosen===String(index)} disabled={checked} onChange={()=>setAnswers(current=>({...current,[activeIndex]:String(index)}))}/>
   <span>{String.fromCharCode(65+index)}.</span><span>{option}</span>
  </label>)}</div>}
  {checked&&<div className="answer-explanation"><b>{correct?'Correct':'Not quite'}</b><p>{question.explanation}</p></div>}
 </div>
 <div className="challenge-navigation">
  <button className="outline-button" disabled={activeIndex===0} onClick={()=>setActiveIndex(index=>index-1)}>‹ Previous</button>
  <span>Question {activeIndex+1} of {questions.length}</span>
  {activeIndex===questions.length-1?<button className="primary-button" disabled={checked||answered!==questions.length} onClick={()=>setChecked(true)}>Check answers</button>:<button className="primary-button" disabled={answers[activeIndex]===undefined||String(answers[activeIndex]).trim()===''} onClick={()=>setActiveIndex(index=>index+1)}>Next ›</button>}
 </div>
 <div className="challenge-actions"><span>{checked?'Score: '+score+' / '+questions.length:answered+' of '+questions.length+' answered'}</span>{checked&&<button className="outline-button" onClick={reset}>Try again</button>}</div>
</section>;
}
