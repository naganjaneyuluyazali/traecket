import {useEffect,useMemo,useState} from 'react';
import {CalendarCheck,CheckCircle2,ChevronLeft,ChevronRight,RotateCcw,Target,Trophy} from 'lucide-react';
import {db} from './db';
import {dailyQuestions} from './challenge';
import type {Subject,ChallengeAttempt} from './types';

function todayKey(){
 const d=new Date();
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}

export default function DailyChallenge({subjects,storage=db}:{subjects:Subject[];storage?:typeof db}){
 const date=todayKey();
 const questions=useMemo(()=>dailyQuestions(date,subjects),[date,subjects]);
 const [answers,setAnswers]=useState<Record<string,number>>({});
 const [checked,setChecked]=useState(false);
 const [activeSubjectId,setActiveSubjectId]=useState(subjects[0]?.id??'');
 const [subjectIndexes,setSubjectIndexes]=useState<Record<string,number>>({});

 useEffect(()=>{
  let live=true;
  (async()=>{
   const old=await storage.challengeAttempt(date);
   if(live&&old){setAnswers(old.answers);setChecked(old.completed);}
  })();
  return()=>{live=false;};
 },[date]);

 useEffect(()=>{
  if(subjects.length&&!subjects.some(s=>s.id===activeSubjectId))setActiveSubjectId(subjects[0].id);
 },[subjects,activeSubjectId]);

 const questionsBySubject=useMemo(()=>subjects.map(subject=>({
  subject,
  questions:questions.filter(q=>q.subjectId===subject.id)
 })),[subjects,questions]);
 const activeGroup=questionsBySubject.find(group=>group.subject.id===activeSubjectId)??questionsBySubject[0];
 const activeQuestions=activeGroup?.questions??[];
 const activeIndex=subjectIndexes[activeGroup?.subject.id??'']??0;
 const question=activeQuestions[activeIndex];
 const score=questions.reduce((n,q)=>n+(answers[q.id]===q.answer?1:0),0);
 const answered=questions.filter(q=>answers[q.id]!==undefined).length;
 const totalMarks=questions.reduce((n,q)=>n+q.marks,0);
 const availableSubjects=questionsBySubject.filter(group=>group.questions.length>0).length;

 async function save(){
  const attempt:ChallengeAttempt={date,answers,score,answered,completed:true,updatedAt:new Date().toISOString()};
  await storage.saveChallengeAttempt(attempt);
  setChecked(true);
 }
 async function reset(){
  if(!confirm('Clear today’s answers and start again?'))return;
  setAnswers({});
  setChecked(false);
  setSubjectIndexes({});
  await storage.deleteChallengeAttempt(date);
 }
 function moveQuestion(next:number){
  if(!activeGroup)return;
  setSubjectIndexes(indexes=>({...indexes,[activeGroup.subject.id]:Math.max(0,Math.min(activeQuestions.length-1,next))}));
 }

 const chosen=question?answers[question.id]:undefined;
 const correct=question?chosen===question.answer:false;

 return <section className="daily-challenge">
  <div className="challenge-head">
   <div>
    <span className="eyebrow">YOUR DAILY PRACTICE · {date}</span>
    <h2><CalendarCheck size={21}/> Daily GCSE Challenge</h2>
    <p>Choose a subject, answer one question at a time, and track your progress.</p>
   </div>
   <div className="challenge-score"><Target size={17}/><b>{answered}/{questions.length}</b><small>answered</small></div>
  </div>

  <div className="challenge-meta">
   <span>{questions.length} questions available today</span>
   <span>{totalMarks} marks available</span>
   <span>{availableSubjects} of {subjects.length} subject banks ready</span>
  </div>

  {checked&&<div className="challenge-result">
   <Trophy size={23}/>
   <div><b>Today's result: {score}/{questions.length} correct</b>
    <p>{score>=Math.ceil(questions.length*.8)?'Excellent work — keep challenging yourself.':score>=Math.ceil(questions.length*.55)?'Good effort. Review the explanations for the questions you missed.':'A useful practice session. Revisit the topics and try again tomorrow.'} Your answers are saved to your student account.</p>
   </div>
  </div>}

  <div className="challenge-subject-tabs" role="tablist" aria-label="Choose a GCSE subject">
   {questionsBySubject.map(({subject,questions:subjectQuestions})=><button
    key={subject.id}
    type="button"
    role="tab"
    aria-selected={activeGroup?.subject.id===subject.id}
    className={'challenge-subject-tab'+(activeGroup?.subject.id===subject.id?' active':'')}
    onClick={()=>setActiveSubjectId(subject.id)}
   >
    <span>{subject.name}</span>
    <small>{subjectQuestions.length?subjectQuestions.length+' questions':'Question bank coming soon'}</small>
   </button>)}
  </div>

  {question?<>
   <div className="challenge-single-question">
    <div className="question-top"><span>QUESTION {activeIndex+1} OF {activeQuestions.length}</span><span>{question.marks} marks · {question.difficulty}</span></div>
    <div className="question-progress"><i style={{width:((activeIndex+1)/activeQuestions.length*100)+'%'}}/></div>
    <h3>{question.prompt}</h3>
    <div className="answer-options">
     {question.options.map((option,index)=><label key={index} className={'answer-option '+(checked&&index===question.answer?'is-correct':'')+(checked&&chosen===index&&!correct?' is-wrong':'')}>
      <input type="radio" name={question.id} checked={chosen===index} disabled={checked} onChange={()=>setAnswers(current=>({...current,[question.id]:index}))}/>
      <span>{String.fromCharCode(65+index)}.</span><span>{option}</span>
      {checked&&index===question.answer&&<CheckCircle2 size={16}/>}
     </label>)}
    </div>
    {checked&&<div className="answer-explanation">
     <b>{correct?'Correct':'Correct answer: '+String.fromCharCode(65+question.answer)}</b>
     <p>{question.explanation}</p>
     <small>Original Traecket GCSE-style practice · {question.marks} marks</small>
    </div>}
   </div>
   <div className="challenge-navigation">
    <button className="outline-button" disabled={activeIndex===0} onClick={()=>moveQuestion(activeIndex-1)}><ChevronLeft size={16}/> Previous</button>
    <span>{activeGroup.subject.name} · Question {activeIndex+1} of {activeQuestions.length}</span>
    {activeIndex===activeQuestions.length-1
     ?<button className="primary-button" disabled={checked||answered!==questions.length} onClick={save}>Check answers <CheckCircle2 size={16}/></button>
     :<button className="primary-button" onClick={()=>moveQuestion(activeIndex+1)}>Next <ChevronRight size={16}/></button>}
   </div>
  </>:<div className="empty-state challenge-empty">
   <Target size={26}/>
   <h3>{activeGroup?.subject.name??'No subject selected'}</h3>
   <p>Questions for this subject are not in the bank yet. This subject will appear here once its verified question set is added.</p>
  </div>}

  <div className="challenge-actions">
   {!checked?<><span>{answered} of {questions.length} available questions answered</span><button className="primary-button" disabled={!questions.length||answered!==questions.length} onClick={save}>Check all answers & save score</button></>:<><span><CheckCircle2 size={16}/> Challenge completed</span><button className="outline-button" onClick={reset}><RotateCcw size={15}/> Try again</button></>}
  </div>
 </section>;
}
