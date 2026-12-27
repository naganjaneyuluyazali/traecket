import {useMemo,useState} from 'react';
import {ChevronLeft,ChevronRight,RotateCcw,Shuffle} from 'lucide-react';

type Card={subjectId:string;subject:string;topic:string;front:string;back:string};
const cards:Card[]=[
 {subjectId:'mathematics',subject:'Maths',topic:'Number',front:'What is the rule for multiplying fractions?',back:'Multiply the numerators together and the denominators together. Simplify the result.'},
 {subjectId:'mathematics',subject:'Maths',topic:'Algebra',front:'How do you solve 3x + 5 = 20?',back:'Subtract 5 from both sides, then divide by 3. x = 5.'},
 {subjectId:'mathematics',subject:'Maths',topic:'Geometry',front:'What is the sum of angles in a triangle?',back:'180°.'},
 {subjectId:'mathematics',subject:'Maths',topic:'Probability',front:'What is the probability of an impossible event?',back:'0. Probability is always between 0 and 1.'},
 {subjectId:'english-language',subject:'English Language',topic:'Language analysis',front:'What is a metaphor?',back:'A comparison that describes something as something else, without using “like” or “as”.'},
 {subjectId:'english-language',subject:'English Language',topic:'Structure',front:'What should you track when analysing text structure?',back:'How the focus, pace, viewpoint or time shifts from the beginning to the end.'},
 {subjectId:'english-language',subject:'English Language',topic:'Creative writing',front:'Name one way to create atmosphere in descriptive writing.',back:'Use precise sensory details, varied sentence lengths and carefully chosen vocabulary.'},
 {subjectId:'english-language',subject:'English Language',topic:'Evaluation',front:'What makes an effective evaluation response?',back:'A clear judgement supported by short, relevant evidence and analysis of the writer’s methods.'},
 {subjectId:'english-literature',subject:'English Literature',topic:'Quotation analysis',front:'What three things should you explain about a quotation?',back:'Its meaning, the writer’s methods, and how it supports your interpretation.'},
 {subjectId:'english-literature',subject:'English Literature',topic:'Context',front:'How should context be used in a literature essay?',back:'Link relevant historical or social context directly to the text and your argument.'},
 {subjectId:'english-literature',subject:'English Literature',topic:'Poetry',front:'What is enjambment?',back:'When a sentence or phrase continues beyond the end of a line without terminal punctuation.'},
 {subjectId:'english-literature',subject:'English Literature',topic:'Shakespeare',front:'What is dramatic irony?',back:'When the audience knows something important that one or more characters do not know.'},
 {subjectId:'biology',subject:'Biology',topic:'Cell biology',front:'What is the function of mitochondria?',back:'They are the site of aerobic respiration, where energy is released for cell processes.'},
 {subjectId:'biology',subject:'Biology',topic:'Organisation',front:'What is the function of red blood cells?',back:'They transport oxygen using haemoglobin.'},
 {subjectId:'biology',subject:'Biology',topic:'Bioenergetics',front:'What is the word equation for photosynthesis?',back:'Carbon dioxide + water → glucose + oxygen.'},
 {subjectId:'biology',subject:'Biology',topic:'Inheritance',front:'What is an allele?',back:'An alternative version of a gene.'},
 {subjectId:'chemistry',subject:'Chemistry',topic:'Atomic structure',front:'What charge does a neutron have?',back:'No charge; it is neutral.'},
 {subjectId:'chemistry',subject:'Chemistry',topic:'Bonding',front:'What happens in ionic bonding?',back:'Electrons are transferred, forming oppositely charged ions that attract.'},
 {subjectId:'chemistry',subject:'Chemistry',topic:'Acids',front:'What is the pH of a neutral solution at room temperature?',back:'pH 7.'},
 {subjectId:'chemistry',subject:'Chemistry',topic:'Rates of reaction',front:'How does increasing temperature usually affect reaction rate?',back:'It increases the rate because particles have more kinetic energy and collide successfully more often.'},
 {subjectId:'physics',subject:'Physics',topic:'Energy',front:'What is the equation linking power, energy and time?',back:'Power = energy transferred ÷ time (P = E / t).'},
 {subjectId:'physics',subject:'Physics',topic:'Electricity',front:'What is the equation linking potential difference, current and resistance?',back:'V = I × R.'},
 {subjectId:'physics',subject:'Physics',topic:'Waves',front:'What is the wave speed equation?',back:'Wave speed = frequency × wavelength (v = fλ).'},
 {subjectId:'physics',subject:'Physics',topic:'Forces',front:'What is the equation for resultant force?',back:'Resultant force = mass × acceleration (F = ma).'}
];
const subjects=[{id:'all',name:'All subjects'},{id:'mathematics',name:'Maths'},{id:'english-language',name:'English Language'},{id:'english-literature',name:'English Literature'},{id:'physics',name:'Physics'},{id:'biology',name:'Biology'},{id:'chemistry',name:'Chemistry'}];
export default function RevisionCards(){
 const [subject,setSubject]=useState('all');
 const [index,setIndex]=useState(0);
 const [revealed,setRevealed]=useState(false);
 const [order,setOrder]=useState<number[]>(cards.map((_,i)=>i));
 const filtered=useMemo(()=>order.map(i=>cards[i]).filter(c=>subject==='all'||c.subjectId===subject),[order,subject]);
 const current=filtered[index];
 function changeSubject(id:string){setSubject(id);setIndex(0);setRevealed(false);}
 function move(next:number){setIndex(Math.max(0,Math.min(filtered.length-1,next)));setRevealed(false);}
 function shuffle(){const next=[...order];for(let i=next.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[next[i],next[j]]=[next[j],next[i]];}setOrder(next);setIndex(0);setRevealed(false);}
 return <section className="revision-cards-page">
  <div className="revision-cards-heading"><div><span className="eyebrow">ACTIVE RECALL PRACTICE</span><h2>GCSE revision cards</h2><p>Choose a subject, read the prompt, then reveal the answer. Try to recall it before turning the card over.</p></div><span className="revision-card-count">{cards.length} starter cards</span></div>
  <div className="revision-subject-tabs">{subjects.map(s=><button key={s.id} className={subject===s.id?'active':''} onClick={()=>changeSubject(s.id)}>{s.name}</button>)}</div>
  {current?<><div className="revision-card-stage"><button type="button" className="revision-flashcard" onClick={()=>setRevealed(v=>!v)} aria-label={revealed?'Show question':'Reveal answer'}><small>{revealed?'ANSWER':'QUESTION'} · {current.subject.toUpperCase()}</small><strong>{revealed?current.back:current.front}</strong><span>{revealed?'Tap to see the question':'Tap to reveal the answer'}</span></button></div><div className="revision-card-controls"><button className="outline-button" onClick={()=>move(index-1)} disabled={index===0}><ChevronLeft size={16}/> Previous</button><span>Card {index+1} of {filtered.length}</span><button className="primary-button" onClick={()=>move(index+1)} disabled={index===filtered.length-1}>Next <ChevronRight size={16}/></button><button className="outline-button" onClick={shuffle}><Shuffle size={15}/> Shuffle</button><button className="outline-button" onClick={()=>{setIndex(0);setRevealed(false)}}><RotateCcw size={15}/> Start again</button></div></>:<div className="revision-empty">No revision cards are available for this subject yet.</div>}
  <p className="revision-card-tip">Tip: say the answer out loud before revealing it. Revisit cards you find difficult.</p>
 </section>;
}
