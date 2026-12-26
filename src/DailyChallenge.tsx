import {useEffect,useMemo,useState} from 'react';
import {CalendarCheck,CheckCircle2,ChevronDown,ChevronUp,RotateCcw,Target,Trophy} from 'lucide-react';
import {db} from './db';
import {dailyQuestions} from './challenge';
import type {Subject,ChallengeAttempt} from './types';
function todayKey(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
export default function DailyChallenge({subjects}:{subjects:Subject[]}){
 const date=todayKey(),questions=useMemo(()=>dailyQuestions(date,subjects),[date,subjects]);
 const [answers,setAnswers]=useState<Record<string,number>>({}),[checked,setChecked]=useState(false),[saved,setSaved]=useState(false),[showAll,setShowAll]=useState(false);
 useEffect(()=>{let live=true;(async()=>{const old=await db.challengeAttempt(date);if(live&&old){setAnswers(old.answers);setChecked(old.completed);setSaved(true);}})();return()=>{live=false;};},[date]);
 const score=questions.reduce((n,q)=>n+(answers[q.id]===q.answer?1:0),0),answered=Object.keys(answers).filter(k=>questions.some(q=>q.id===k)).length;
 const totalMarks=questions.reduce((n,q)=>n+q.marks,0);
 async function save(){const attempt:ChallengeAttempt={date,answers,score,answered,completed:true,updatedAt:new Date().toISOString()};await db.saveChallengeAttempt(attempt);setChecked(true);setSaved(true);}
 async function reset(){if(!confirm('Clear today’s answers and start again?'))return;setAnswers({});setChecked(false);setSaved(false);await db.deleteChallengeAttempt(date);}
 return <section className="daily-challenge">
  <div className="challenge-head"><div><span className="eyebrow">YOUR DAILY PRACTICE · {date}</span><h2><CalendarCheck size={21}/> Daily GCSE Challenge</h2><p>15 original exam-style questions. Take your time and learn from each explanation.</p></div><div className="challenge-score"><Target size={17}/><b>{answered}/15</b><small>answered</small></div></div>
  <div className="challenge-meta"><span>5 Mathematics</span><span>5 {questions[5]?.subjectName}</span><span>5 {questions[10]?.subjectName}</span><span>{totalMarks} marks available</span></div>
  {checked&&<div className="challenge-result"><Trophy size={23}/><div><b>Today's result: {score}/15 correct</b><p>{score>=12?'Excellent work — keep challenging yourself.':score>=8?'Good effort. Review the explanations for the questions you missed.':'A useful practice session. Revisit the topics below and try again tomorrow.'} Your answers are saved on this device.</p></div></div>}
  <div className="challenge-questions">{questions.map((q,i)=>{const chosen=answers[q.id];const correct=chosen===q.answer;return <article className="challenge-question" key={q.id}><div className="question-top"><span>QUESTION {i+1} · {q.subjectName}</span><span>{q.marks} marks · {q.difficulty}</span></div><h3>{q.prompt}</h3><div className="question-meta">{q.topic} · {q.examBoard} · {q.specification}</div><div className="answer-options">{q.options.map((option,index)=><label key={index} className={'answer-option '+(checked&&index===q.answer?'is-correct':'')+(checked&&chosen===index&&!correct?' is-wrong':'')}><input type="radio" name={q.id} checked={chosen===index} disabled={checked} onChange={()=>setAnswers(a=>({...a,[q.id]:index}))}/><span>{String.fromCharCode(65+index)}.</span><span>{option}</span>{checked&&index===q.answer&&<CheckCircle2 size={16}/>}</label>)}</div>{checked&&<div className="answer-explanation"><b>{correct?'Correct':'Correct answer: '+String.fromCharCode(65+q.answer)}</b><p>{q.explanation}</p><small>Question source: Original Traecket GCSE-style practice · {q.marks} marks</small></div>}</article>})}</div>
  <div className="challenge-actions">{!checked?<><span>{answered} of 15 answered</span><button className="primary-button" disabled={answered!==15} onClick={save}>Check answers & save score</button></>:<><span><CheckCircle2 size={16}/> Challenge completed</span><button className="outline-button" onClick={()=>setShowAll(v=>!v)}>{showAll?'Hide':'Show'} answer review {showAll?<ChevronUp size={15}/>:<ChevronDown size={15}/>}</button><button className="outline-button" onClick={reset}><RotateCcw size={15}/> Try again</button></>}</div>
  {checked&&showAll&&<p className="review-note">Correct answers and explanations are shown under every question above.</p>}
 </section>;
}
