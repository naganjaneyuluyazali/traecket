import {useEffect,useMemo,useState} from 'react';
import {CalendarCheck,CheckCircle2,ChevronLeft,ChevronRight,RotateCcw,Target,Trophy,History} from 'lucide-react';
import {db} from './db';
import {dailyQuestions} from './challenge';
import type {Subject,ChallengeAttempt} from './types';

function todayKey(){
 const d=new Date();
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
function answerKey(question:{id:string;subjectId:string}){ return `${question.subjectId}::${question.id}`; }
function restoreAnswers(saved:Record<string,number>,questions:{id:string;subjectId:string}[]){
 const counts=questions.reduce<Record<string,number>>((all,q)=>({...all,[q.id]:(all[q.id]??0)+1}),{});
 const restored:Record<string,number>={};
 for(const question of questions){
  const key=answerKey(question);
  if(Object.prototype.hasOwnProperty.call(saved,key)) restored[key]=saved[key];
  else if(counts[question.id]===1 && Object.prototype.hasOwnProperty.call(saved,question.id)) restored[key]=saved[question.id];
 }
 return restored;
}
function displayDate(value:string){
 return new Date(value+'T12:00:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
}

export default function DailyChallenge({subjects,storage=db}:{subjects:Subject[];storage?:typeof db}){
 const challengeSubjects=useMemo(()=>subjects.filter(s=>['mathematics','english-language','english-literature','physics','biology','chemistry'].includes(s.id)),[subjects]);
 const today=todayKey();
 const [date,setDate]=useState(today);
 const questions=useMemo(()=>dailyQuestions(date,subjects),[date,subjects]);
 const [answers,setAnswers]=useState<Record<string,number>>({});
 const [checked,setChecked]=useState(false);
 const [activeSubjectId,setActiveSubjectId]=useState(subjects[0]?.id??'');
 const [subjectIndexes,setSubjectIndexes]=useState<Record<string,number>>({});
 const [history,setHistory]=useState<ChallengeAttempt[]>([]);
 const [loaded,setLoaded]=useState(false);
 const [hasAttempt,setHasAttempt]=useState(false);

 async function refreshHistory(){
  const attempts=await storage.challengeAttempts();
  setHistory([...attempts].sort((a,b)=>b.date.localeCompare(a.date)));
 }
 useEffect(()=>{
  let live=true;
  setLoaded(false);
  setAnswers({});
  setChecked(false);
  setHasAttempt(false);
  setSubjectIndexes({});
  (async()=>{
   const [old]=await Promise.all([storage.challengeAttempt(date),refreshHistory()]);
   if(!live)return;
   if(old){setAnswers(restoreAnswers(old.answers,questions));setChecked(old.completed);setHasAttempt(true);}
   setLoaded(true);
  })().catch(error=>{console.error('Could not load challenge history',error);if(live)setLoaded(true);});
  return()=>{live=false;};
 },[date,storage]);

 useEffect(()=>{
  if(challengeSubjects.length&&!challengeSubjects.some(s=>s.id===activeSubjectId))setActiveSubjectId(challengeSubjects[0].id);
 },[challengeSubjects,activeSubjectId]);

 const questionsBySubject=useMemo(()=>challengeSubjects.map(subject=>({
  subject,
  questions:questions.filter(q=>q.subjectId===subject.id)
 })),[challengeSubjects,questions]);
 const activeGroup=questionsBySubject.find(group=>group.subject.id===activeSubjectId)??questionsBySubject[0];
 const activeQuestions=activeGroup?.questions??[];
 const activeIndex=subjectIndexes[activeGroup?.subject.id??'']??0;
 const question=activeQuestions[activeIndex];
 const score=questions.reduce((n,q)=>n+(answers[answerKey(q)]===q.answer?1:0),0);
 const answered=questions.filter(q=>answers[answerKey(q)]!==undefined).length;
 const totalMarks=questions.reduce((n,q)=>n+q.marks,0);
 const availableSubjects=questionsBySubject.filter(group=>group.questions.length>0).length;
 const isToday=date===today;

 async function save(){
  const attempt:ChallengeAttempt={date,answers,score,answered,completed:true,updatedAt:new Date().toISOString()};
  await storage.saveChallengeAttempt(attempt);
  setChecked(true);
  setHasAttempt(true);
  await refreshHistory();
 }
 async function reset(){
  if(!confirm('Reset this daily challenge? Your saved answers and score for this date will be cleared. The same questions will remain available to practise again.'))return;
  setAnswers({});
  setChecked(false);
  setHasAttempt(false);
  setSubjectIndexes({});
  await storage.deleteChallengeAttempt(date);
  await refreshHistory();
 }
 function moveQuestion(next:number){
  if(!activeGroup)return;
  setSubjectIndexes(indexes=>({...indexes,[activeGroup.subject.id]:Math.max(0,Math.min(activeQuestions.length-1,next))}));
 }
 function shiftDate(days:number){
  const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+days);
  const next=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  if(next<=today)setDate(next);
 }
 const currentAnswerKey=question?answerKey(question):'';
 const chosen=question?answers[currentAnswerKey]:undefined;
 const correct=question?chosen===question.answer:false;

 return <section className="daily-challenge">
  <div className="challenge-head">
   <div>
    <span className="eyebrow">DAILY PRACTICE · {displayDate(date).toUpperCase()}</span>
    <h2><CalendarCheck size={21}/> Daily GCSE Challenge</h2>
    <p>{isToday?'Complete today’s questions and build a consistent revision habit.':'Review or complete the challenge for this date.'}</p>
   </div>
   <div className="challenge-score"><Target size={17}/><b>{answered}/{questions.length}</b><small>answered</small></div>
  </div>

  <div className="challenge-date-bar">
   <button className="outline-button" aria-label="Previous day" onClick={()=>shiftDate(-1)}><ChevronLeft size={16}/></button>
   <label className="challenge-date-picker"><CalendarCheck size={16}/><span>Date</span><input type="date" value={date} max={today} onChange={e=>e.target.value&&setDate(e.target.value)}/></label>
   <button className="outline-button" aria-label="Next day" disabled={isToday} onClick={()=>shiftDate(1)}><ChevronRight size={16}/></button>
   {!isToday&&<button className="text-button" onClick={()=>setDate(today)}>Go to today</button>}
   <span className={'challenge-date-status '+(checked?'complete':'')}>{checked?'Completed':hasAttempt?'Saved attempt':'Not completed'}</span>
  </div>

  <div className="challenge-history">
   <div className="history-title"><History size={16}/><b>Challenge history</b><span>{history.length} saved {history.length===1?'day':'days'}</span></div>
   {history.length?<div className="history-dates">{history.map(item=><button key={item.date} className={'history-date'+(item.date===date?' active':'')} onClick={()=>setDate(item.date)}><span>{new Date(item.date+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'})}</span><b>{item.score}/{item.answered}</b><small>{item.completed?'Completed':'In progress'}</small></button>)}</div>:<p className="history-empty">Your completed daily challenges will appear here, organised by date.</p>}
  </div>

  <div className="challenge-meta">
   <span>{questions.length} questions available</span>
   <span>{totalMarks} marks available</span>
   <span>{availableSubjects} of {challengeSubjects.length} subject banks ready</span>
  </div>

  {checked&&<div className="challenge-result">
   <Trophy size={23}/>
   <div><b>{isToday?"Today's":displayDate(date)+"'s"} result: {score}/{questions.length} correct</b>
    <p>{score>=Math.ceil(questions.length*.8)?'Excellent work — keep challenging yourself.':score>=Math.ceil(questions.length*.55)?'Good effort. Review the explanations for the questions you missed.':'A useful practice session. Revisit the topics and try again.'} Your answers are saved to your student account.</p>
   </div>
  </div>}

  <div className="challenge-subject-tabs" role="tablist" aria-label="Choose a GCSE subject">
   {questionsBySubject.map(({subject,questions:subjectQuestions})=><button key={subject.id} type="button" role="tab" aria-selected={activeGroup?.subject.id===subject.id} className={'challenge-subject-tab'+(activeGroup?.subject.id===subject.id?' active':'')} onClick={()=>setActiveSubjectId(subject.id)}>
    <span>{subject.name}</span><small>{subjectQuestions.length?subjectQuestions.length+' questions':'Question bank coming soon'}</small>
   </button>)}
  </div>

  {!loaded?<div className="loading">Loading this day’s challenge…</div>:question?<>
   <div className="challenge-single-question">
    <div className="question-top"><span>QUESTION {activeIndex+1} OF {activeQuestions.length}</span><span>{question.marks} marks · {question.difficulty}</span></div>
    <div className="question-progress"><i style={{width:((activeIndex+1)/activeQuestions.length*100)+'%'}}/></div>
    <h3>{question.prompt}</h3>
    <div className="question-source-label">
     {question.sourceType==='past-paper-inspired'&&question.sourceReference?
      <><b>Past-paper-inspired</b><span>Based on Pearson Edexcel {question.sourceReference.specificationCode} · {question.sourceReference.examSeries} {question.sourceReference.examYear} · {question.sourceReference.paperReference} · {question.sourceReference.questionReference}</span><a href={question.sourceReference.officialSourceUrl} target="_blank" rel="noreferrer">View source reference</a></>:
      <><b>Additional practice</b><span>Original Traecket practice question</span></>}
    </div>
    <div className="answer-options">
     {question.options.map((option,index)=><label key={index} className={'answer-option '+(checked&&index===question.answer?'is-correct':'')+(checked&&chosen===index&&!correct?' is-wrong':'')}>
      <input type="radio" name={currentAnswerKey} checked={chosen===index} disabled={checked} onChange={()=>setAnswers(current=>({...current,[currentAnswerKey]:index}))}/>
      <span>{String.fromCharCode(65+index)}.</span><span>{option}</span>{checked&&index===question.answer&&<CheckCircle2 size={16}/>}
     </label>)}
    </div>
    {checked&&<div className="answer-explanation"><b>{correct?'Correct':'Correct answer: '+String.fromCharCode(65+question.answer)}</b><p>{question.explanation}</p><small>{question.sourceType==='past-paper-inspired'?'Original question inspired by a Pearson Edexcel paper format':'Additional original Traecket practice'} · {question.marks} marks</small></div>}
   </div>
   <div className="challenge-navigation">
    <button className="outline-button" disabled={activeIndex===0} onClick={()=>moveQuestion(activeIndex-1)}><ChevronLeft size={16}/> Previous</button>
    <span>{activeGroup.subject.name} · Question {activeIndex+1} of {activeQuestions.length}</span>
    {activeIndex===activeQuestions.length-1?<button className="primary-button" disabled={checked||answered!==questions.length} onClick={save}>Check answers <CheckCircle2 size={16}/></button>:<button className="primary-button" onClick={()=>moveQuestion(activeIndex+1)}>Next <ChevronRight size={16}/></button>}
   </div>
  </>:<div className="empty-state challenge-empty"><Target size={26}/><h3>{activeGroup?.subject.name??'No subject selected'}</h3><p>Questions for this subject are not in the bank yet. This subject will appear here once its question set is added.</p></div>}

  <div className="challenge-actions">
   {!checked?<><span>{answered} of {questions.length} available questions answered</span><button className="primary-button" disabled={!loaded||!questions.length||answered!==questions.length} onClick={save}>Check all answers & save score</button></>:<span><CheckCircle2 size={16}/> Challenge completed and saved</span>}
   <button className="outline-button" disabled={!loaded||(!hasAttempt&&answered===0)} onClick={reset}><RotateCcw size={15}/> Reset challenge</button>
  </div>
 </section>;
}
