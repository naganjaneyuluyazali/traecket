import {useState} from 'react';

type Subject='Maths'|'Physics';
const formulas={
 Maths:[
  {name:'Pythagoras’ theorem',formula:'a² + b² = c²',detail:'For a right-angled triangle. c is the hypotenuse.'},
  {name:'Direct proportion',formula:'y = kx',detail:'k is the constant of proportionality. If x doubles, y doubles.'}
 ],
 Physics:[
  {name:'Electrical power',formula:'P = V × I',detail:'Power (W) = potential difference (V) × current (A).'},
  {name:'Resultant force',formula:'F = m × a',detail:'Force (N) = mass (kg) × acceleration (m/s²).'},
  {name:'Wave speed',formula:'v = f × λ',detail:'Wave speed (m/s) = frequency (Hz) × wavelength (m).'},
  {name:'Density',formula:'ρ = m ÷ V',detail:'Density (kg/m³ or g/cm³) = mass ÷ volume.'}
 ]
};
export default function FormulaLibrary(){
 const [subject,setSubject]=useState<Subject>('Maths');
 return <section className="formula-library-page">
  <div className="formula-library-heading"><div><span className="eyebrow">GCSE REVISION TOOLS</span><h2>Formula Library</h2><p>Quick reference formulas from your Daily Challenge question bank.</p></div><span className="formula-library-count">{formulas[subject].length} formulas</span></div>
  <div className="formula-subject-tabs">{(['Maths','Physics'] as const).map(item=><button type="button" key={item} className={subject===item?'active':''} onClick={()=>setSubject(item)}>{item}</button>)}</div>
  <div className="formula-grid">{formulas[subject].map(item=><article className="formula-card" key={item.name}><h3>{item.name}</h3><div className="formula-expression">{item.formula}</div><p>{item.detail}</p></article>)}</div>
  <p className="formula-library-note">More GCSE formulas can be added as the question bank grows.</p>
 </section>;
}
