import {useMemo,useState} from 'react';
import {dailyQuestions} from './challenge';
import type {Subject} from './types';

type SubjectTab='Maths'|'Physics';
type Formula={name:string;formula:string;detail:string;topic:string};
const formulaByTopic:Record<string,Formula>={
 'Pythagoras’ theorem':{name:'Pythagoras’ theorem',formula:'a² + b² = c²',detail:'For a right-angled triangle. c is the hypotenuse.','topic':'Pythagoras’ theorem'},
 'Direct proportion':{name:'Direct proportion',formula:'y = kx',detail:'k is the constant of proportionality.','topic':'Direct proportion'},
 'Electrical power':{name:'Electrical power',formula:'P = V × I',detail:'Power (W) = potential difference (V) × current (A).','topic':'Electrical power'},
 'Resultant force':{name:'Resultant force',formula:'F = m × a',detail:'Force (N) = mass (kg) × acceleration (m/s²).','topic':'Resultant force'},
 'Wave speed':{name:'Wave speed',formula:'v = f × λ',detail:'Wave speed (m/s) = frequency (Hz) × wavelength (m).','topic':'Wave speed'},
 'Density':{name:'Density',formula:'ρ = m ÷ V',detail:'Density = mass ÷ volume. Use consistent units (e.g. kg/m³ or g/cm³).','topic':'Density'}
};
function todayKey(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
export default function FormulaLibrary({subjects}:{subjects:Subject[]}){
 const [subject,setSubject]=useState<SubjectTab>('Maths');
 const currentQuestions=useMemo(()=>dailyQuestions(todayKey(),subjects),[subjects]);
 const formulas=useMemo(()=>{
  const subjectId=subject==='Maths'?'mathematics':'physics';
  const topics=new Set(currentQuestions.filter(q=>q.subjectId===subjectId).map(q=>q.topic));
  return Object.values(formulaByTopic).filter(item=>topics.has(item.topic));
 },[currentQuestions,subject]);
 return <section className="formula-library-page">
  <div className="formula-library-heading"><div><span className="eyebrow">GCSE REVISION TOOLS</span><h2>Formula Library</h2><p>Automatically refreshed from today’s Daily Challenge question set.</p></div><span className="formula-library-count">{formulas.length} formulas</span></div>
  <div className="formula-subject-tabs">{(['Maths','Physics'] as const).map(item=><button type="button" key={item} className={subject===item?'active':''} onClick={()=>setSubject(item)}>{item}</button>)}</div>
  <div className="formula-grid">{formulas.length?formulas.map(item=><article className="formula-card" key={item.name}><h3>{item.name}</h3><div className="formula-expression">{item.formula}</div><p>{item.detail}</p></article>):<div className="empty-state"><h3>No formula topics in today’s challenge</h3><p>Formulas will appear here automatically when today’s {subject} questions include supported formula topics.</p></div>}</div>
  <p className="formula-library-note">The list is rebuilt from the current Daily Challenge whenever the student workspace loads, so it stays aligned with the latest question set.</p>
 </section>;
}
