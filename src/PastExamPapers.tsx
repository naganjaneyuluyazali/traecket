import {useMemo,useState} from 'react';
import {ExternalLink,Search} from 'lucide-react';

const boards=[
 {name:'AQA',description:'Find GCSE question papers, mark schemes and examiner reports by subject and exam series.',url:'https://www.aqa.org.uk/past-papers-and-mark-schemes-finder'},
 {name:'Pearson Edexcel',description:'Search GCSE papers by qualification, subject and exam series. Some recent papers are restricted to teachers.',url:'https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html?Qualification-Family=GCSE'},
 {name:'OCR (Cambridge)',description:'Find GCSE question papers, mark schemes, examiner reports and practice materials.',url:'https://www.ocr.org.uk/qualifications/past-paper-finder/'},
 {name:'WJEC / Eduqas',description:'Search public GCSE past papers and mark schemes. Choose GCSE and the correct brand (WJEC or Eduqas).',url:'https://www.wjec.co.uk/ed/home/past-papers-and-mark-schemes/'},
 {name:'CCEA',description:'Browse GCSE past papers by subject. CCEA provides subject-based downloads.',url:'https://apps.ccea.org.uk/pastpapers/'}
];
export default function PastExamPapers(){
 const [query,setQuery]=useState('');
 const filtered=useMemo(()=>boards.filter(b=>(b.name+' '+b.description).toLowerCase().includes(query.toLowerCase())),[query]);
 return <section className="past-papers-page">
  <div className="past-papers-intro"><span className="eyebrow">GCSE REVISION RESOURCES</span><h2>Past GCSE exam papers</h2><p>Open the official exam-board websites to find previous question papers, mark schemes and examiner reports. Choose the same exam board and specification that your school uses.</p></div>
  <label className="past-papers-search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find an exam board…"/></label>
  {filtered.length?<div className="past-board-grid">{filtered.map(board=><article className="past-board-card" key={board.name}><h3>{board.name}</h3><p>{board.description}</p><a href={board.url} target="_blank" rel="noreferrer">Find past papers <ExternalLink size={14}/></a></article>)}</div>:<div className="past-no-results">No exam board matches “{query}”.</div>}
  <div className="past-papers-help"><b>Tip:</b> Ask your school which exam board, specification code and tier (Foundation or Higher) you are entered for. The latest papers may be held back for school mock exams, so not every exam series will be publicly available.</div>
 </section>;
}
