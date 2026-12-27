import {useMemo,useState} from 'react';
import {dailyQuestions} from './challenge';
import type {Subject} from './types';

type SubjectTab='Maths'|'Physics';
type Formula={name:string;formula:string;detail:string;topic:string;subjectId:'mathematics'|'physics'};
const formulaByTopic:Record<string,Formula>={
 'Pythagoras’ theorem':{name:'Pythagoras’ theorem',formula:'a² + b² = c²',detail:'For a right-angled triangle. c is the hypotenuse.','topic':'Pythagoras’ theorem',subjectId:'mathematics'},
 'Direct proportion':{name:'Direct proportion',formula:'y = kx',detail:'k is the constant of proportionality.','topic':'Direct proportion',subjectId:'mathematics'},
 'Electrical power':{name:'Electrical power',formula:'P = V × I',detail:'Power (W) = potential difference (V) × current (A).','topic':'Electrical power',subjectId:'physics'},
 'Resultant force':{name:'Resultant force',formula:'F = m × a',detail:'Force (N) = mass (kg) × acceleration (m/s²).','topic':'Resultant force',subjectId:'physics'},
 'Wave speed':{name:'Wave speed',formula:'v = f × λ',detail:'Wave speed (m/s) = frequency (Hz) × wavelength (m).','topic':'Wave speed',subjectId:'physics'},
 'Density':{name:'Density',formula:'ρ = m ÷ V',detail:'Density = mass ÷ volume. Use consistent units (e.g. kg/m³ or g/cm³).','topic':'Density',subjectId:'physics'}
};
function todayKey(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
export default function FormulaLibrary({subjects}:{subjects:Subject[]}){
 const [subject,setSubject]=useState<SubjectTab>('Maths');
 const currentQuestions=useMemo(()=>dailyQuestions(todayKey(),subjects),[subjects]);
 const formulas=useMemo(()=>{
  const subjectId=subject==='Maths'?'mathematics':'physics';
  // Keep the complete formula catalogue visible. Daily Challenge topics are
  // an additional source for discovery, never a filter that removes older items.
  const latestTopics=new Set(currentQuestions.filter(q=>q.subjectId===subjectId).map(q=>q.topic));
  const catalogue=Object.values(formulaByTopic).filter(item=>item.subjectId===subjectId);
  const latestMatches=catalogue.filter(item=>latestTopics.has(item.topic));
  const retained=catalogue.filter(item=>!latestTopics.has(item.topic));
  return [...latestMatches,...retained];
 },[currentQuestions,subject]);
 return <section className="formula-library-page">
  <div className="formula-library-heading"><div><span className="eyebrow">GCSE REVISION TOOLS</span><h2>Formula Library</h2><p>Your complete formula collection, with today’s challenge topics surfaced first.</p></div><span className="formula-library-count">{formulas.length} formulas</span></div>
  <div className="formula-subject-tabs">{(['Maths','Physics'] as const).map(item=><button type="button" key={item} className={subject===item?'active':''} onClick={()=>setSubject(item)}>{item}</button>)}</div>
  <div className="formula-grid">{formulas.length?formulas.map(item=><article className="formula-card" key={item.name}><h3>{item.name}</h3><div className="formula-expression">{item.formula}</div><p>{item.detail}</p></article>):<div className="empty-state"><h3>No formula topics in today’s challenge</h3><p>Formulas will appear here automatically when today’s {subject} questions include supported formula topics.</p></div>}</div>
  <p className="formula-library-note">Your existing formulas are retained. Today’s Daily Challenge topics are brought to the top; older formulas remain available.</p>
 </section>;
}
