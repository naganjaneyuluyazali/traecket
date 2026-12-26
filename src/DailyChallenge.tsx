import {useEffect,useMemo,useState} from 'react';
import {CalendarCheck,CheckCircle2,ChevronLeft,ChevronRight,RotateCcw,Target,Trophy} from 'lucide-react';
import {db} from './db';
import {dailyQuestions} from './challenge';
import type {Subject,ChallengeAttempt} from './types';
function todayKey(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
export default function DailyChallenge({subjects}:{subjects:Subject[]}){
 const date=todayKey(),questions=useMemo(()=>dailyQuestions(date,subjects),[date,subjects]);
 const [answers,setAnswers]=useState<Record<string,number>>({});
 const [checked,setChecked]=useState(false);
 const [activeIndex,setActiveIndex]=useState(0);
 useEffect(()=>{let live=true;(async()=>{const old=await db.challengeAttempt(date);if(live&&old){setAnswers(old.answers);setChecked(old.completed);}})();return()=>{live=false;};},[date]);
 const question=questions[activeIndex];
 const score=questions.reduce((n,q)=>n+(answers[q.id]===q.answer?1:0),0);
 const answered=Object.keys(answers).filter(k=>questions.some(q=>q.id===k)).length;
 const totalMarks=questions.reduce((n,q)=>n+q.marks,0);
 async function save(){const attempt:ChallengeAttempt={date,answers,score,answered,completed:true,updatedAt:new Date().toISOString()};await db.saveChallengeAttempt(attempt);setChecked(true);}
 async function reset(){if(!confirm('Clear today’s answers and start again?'))return;setAnswers({});setChecked(false);setActiveIndex(0);await db.deleteChallengeAttempt(date);}
 if(!question)return <section className="daily-challenge"><p>No questions are available today.</p></section>;
 const chosen=answers[question.id],correct=chosen===question.answer;
 return <section className="daily-challenge">
  <div className="challenge-head"><div><span className="eyebrow">YOUR DAILY PRACTICE · {date}</span><h2><CalendarCheck size={21}/> Daily GCSE Challenge</h2><p>15 questions. One at a time. Work at your own pace.</p></div><div className="challenge-score"><Target size={17}/><b>{answered}/15</b><small>answered</small></div></div>
  <div className="challenge-meta"><span>15 questions</span><span>{totalMarks} marks available</span><span>Original GCSE-style practice</span></div>
  {checked&&<div className="challenge-result"><Trophy size={23}/><div><b>Today's result: {score}/15 correct</b><p>{score>=12?'Excellent work — keep challenging yourself.':score>=8?'Good effort. Review the explanations for the questions you missed.':'A useful practice session. Revisit the topics and try again tomorrow.'} Your answers are saved on this device.</p></div></div>}
  <div className="challenge-single-question">
   <div className="question-top"><span>QUESTION {activeIndex+1} OF 15</span><span>{question.marks} marks · {question.difficulty}</span></div>
   <div className="question-progress"><i style={{width:((activeIndex+1)/questions.length*100)+'%'}}/></div>
   <h3>{question.prompt}</h3>
   <div className="answer-options">{question.options.map((option,index)=><label key={index} className={'answer-option '+(checked&&index===question.answer?'is-correct':'')+(checked&&chosen===index&&!correct?' is-wrong':'')}><input type="radio" name={question.id} checked={chosen===index} disabled={checked} onChange={()=>setAnswers(a=>({...a,[question.id]:index}))}/><span>{String.fromCharCode(65+index)}.</span><span>{option}</span>{checked&&index===question.answer&&<CheckCircle2 size={16}/>}</label>)}</div>
   {checked&&<div className="answer-explanation"><b>{correct?'Correct':'Correct answer: '+String.fromCharCode(65+question.answer)}</b><p>{question.explanation}</p><small>Original Traecket GCSE-style practice · {question.marks} marks</small></div>}
  </div>
  <div className="challenge-navigation"><button className="outline-button" disabled={activeIndex===0} onClick={()=>setActiveIndex(i=>Math.max(0,i-1))}><ChevronLeft size={16}/> Previous</button><span>Question {activeIndex+1} of 15</span>{activeIndex===14?<button className="primary-button" disabled={answered!==15||checked} onClick={save}>Check answers <CheckCircle2 size={16}/></button>:<button className="primary-button" onClick={()=>setActiveIndex(i=>Math.min(14,i+1))}>Next <ChevronRight size={16}/></button>}</div>
  <div className="challenge-actions">{!checked?<><span>{answered} of 15 answered</span><button className="primary-button" disabled={answered!==15} onClick={save}>Check all answers & save score</button></>:<><span><CheckCircle2 size={16}/> Challenge completed</span><button className="outline-button" onClick={reset}><RotateCcw size={15}/> Try again</button></>}</div>
 </section>;
}
