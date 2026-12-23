"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { TRACKS, TARGETS, QUESTIONS, SKILLS, LEVELS, type Question, type Track } from "@/lib/data";
import { scoreAnswer, type Feedback, type Attempt } from "@/lib/logic";

type Tab="Practice"|"Questions"|"Mock"|"Progress"|"Profile";
type Ai={score:number|null;strengths:string[];fixes:string[];improved:string;followUp:string};
const pick=(pool:Question[],avoid?:string)=>{const p=pool.filter(q=>q.id!==avoid);return p[Math.floor(Math.random()*p.length)]||pool[0];};
const fmt=(s:number)=>`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;

export default function Home(){
 const[tab,setTab]=useState<Tab>("Practice");
 const[target,setTarget]=useState(TARGETS[0]);
 const[track,setTrack]=useState<Track>(TARGETS[0].tracks[0]);
 const[q,setQ]=useState<Question>(()=>QUESTIONS.find(x=>x.track===TARGETS[0].tracks[0])||QUESTIONS[0]);
 const[answer,setAnswer]=useState("");const[fb,setFb]=useState<Feedback|null>(null);
 const[ai,setAi]=useState<Ai|null>(null);const[aiMsg,setAiMsg]=useState("");const[aiBusy,setAiBusy]=useState(false);
 const[left,setLeft]=useState(q.seconds);const[running,setRunning]=useState(false);const[startedAt,setStartedAt]=useState(0);const[used,setUsed]=useState(0);
 const[speech,setSpeech]=useState("");const[listening,setListening]=useState(false);const[focused,setFocused]=useState(false);
 const[attempts,setAttempts]=useState<Attempt[]>([]);
 const[search,setSearch]=useState("");const[qTrack,setQTrack]=useState<string>("All");
 const[profile,setProfile]=useState({target:TARGETS[0].name,level:LEVELS[1],skills:[] as string[]});
 const recRef=useRef<any>(null);
 useEffect(()=>{try{setAttempts(JSON.parse(localStorage.getItem("if-attempts")||"[]"));const p=JSON.parse(localStorage.getItem("if-profile")||"null");if(p)setProfile(p);}catch{}},[]);
 useEffect(()=>{if(!running)return;const t=setInterval(()=>setLeft(s=>{if(s<=1){setRunning(false);return 0;}return s-1;}),1000);return()=>clearInterval(t);},[running]);
 const load=(nq:Question)=>{setQ(nq);setTrack(nq.track);setAnswer("");setFb(null);setAi(null);setAiMsg("");setLeft(nq.seconds);setRunning(false);setUsed(0);setSpeech("");window.scrollTo({top:0,behavior:"smooth"});};
 const newQuestion=(t:Track=track)=>load(pick(QUESTIONS.filter(x=>x.track===t),q.id));
 const chooseTarget=(name:string)=>{const t=TARGETS.find(x=>x.name===name)||TARGETS[0];setTarget(t);const pool=QUESTIONS.filter(x=>t.tracks.includes(x.track));load(pick(pool));};
 const hear=()=>{try{const u=new SpeechSynthesisUtterance(q.q);u.rate=.95;speechSynthesis.cancel();speechSynthesis.speak(u);}catch{setSpeech("Hearing the question is not supported in this browser. Read it above.");}};
 const speak=()=>{
  const SR=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition;
  if(!SR){setSpeech("Speaking is not supported in this browser. Type your answer below instead — that works fully.");return;}
  if(listening){recRef.current?.stop();return;}
  const rec=new SR();recRef.current=rec;rec.lang="en-NG";rec.interimResults=true;rec.continuous=true;
  rec.onstart=()=>{setListening(true);setSpeech("Listening… speak now. Tap Stop when done.");};
  rec.onresult=(e:any)=>{let final="";for(const r of e.results)if(r.isFinal)final+=r[0].transcript+" ";if(final)setAnswer(a=>(a+" "+final).trim());};
  rec.onerror=(e:any)=>{setListening(false);setSpeech(e.error==="not-allowed"?"Microphone blocked. Allow microphone in Chrome site settings, or type below.":e.error==="no-speech"?"I heard nothing. Move closer and try again, or type below.":"Speaking stopped ("+e.error+"). Typing below works fully.");};
  rec.onend=()=>setListening(false);
  try{rec.start();}catch{setSpeech("Could not start the microphone. Type below instead.");}
 };
 const check=()=>{
  const secs=used||(startedAt?Math.round((Date.now()-startedAt)/1000):0);
  const f=scoreAnswer(answer,q,secs);setFb(f);setAi(null);setAiMsg("");
  const a:Attempt={id:String(Date.now()),at:Date.now(),track:q.track,question:q.q,score:f.score,words:f.words};
  const next=[a,...attempts].slice(0,100);setAttempts(next);try{localStorage.setItem("if-attempts",JSON.stringify(next));}catch{}
  setTimeout(()=>document.getElementById("feedback")?.scrollIntoView({behavior:"smooth"}),80);
 };
 const askGemini=async()=>{
  setAiBusy(true);setAiMsg("");
  try{const r=await fetch("/api/feedback",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question:q.q,answer,track:q.track})});
   const d=await r.json().catch(()=>({}));
   if(!r.ok)setAiMsg(d.error||"Gemini could not answer. The free checker still works.");else setAi(d);
  }catch{setAiMsg("Could not reach Gemini. The free checker still works.");}
  setAiBusy(false);
 };
 const followUp=(text:string)=>load({...q,id:"follow-"+Date.now(),q:text,checks:"Follow-up: go deeper with evidence",starters:["To be specific…","One example is…","The trade-off is…"],followUps:q.followUps});
 // Mock
 const[mockQs,setMockQs]=useState<Question[]>([]);const[mockI,setMockI]=useState(0);const[mockAns,setMockAns]=useState("");const[mockScores,setMockScores]=useState<{q:Question;score:number;fb:Feedback}[]>([]);const[mockLeft,setMockLeft]=useState(0);
 useEffect(()=>{if(tab!=="Mock"||!mockQs.length||mockI>=mockQs.length)return;const t=setInterval(()=>setMockLeft(s=>Math.max(0,s-1)),1000);return()=>clearInterval(t);},[tab,mockQs,mockI]);
 const startMock=()=>{const pool=[...QUESTIONS.filter(x=>target.tracks.includes(x.track))].sort(()=>Math.random()-.5);const seen=new Set<string>();const sel:Question[]=[];for(const x of pool){if(!seen.has(x.track)||sel.length>=target.tracks.length){sel.push(x);seen.add(x.track);}if(sel.length===5)break;}setMockQs(sel);setMockI(0);setMockScores([]);setMockAns("");setMockLeft(sel[0]?.seconds||90);};
 const mockNext=()=>{const cur=mockQs[mockI];const f=scoreAnswer(mockAns,cur,cur.seconds-mockLeft);const scores=[...mockScores,{q:cur,score:f.score,fb:f}];setMockScores(scores);setMockAns("");const n=mockI+1;setMockI(n);if(n<mockQs.length)setMockLeft(mockQs[n].seconds);};
 const filtered=useMemo(()=>QUESTIONS.filter(x=>(qTrack==="All"||x.track===qTrack)&&(x.q+" "+x.track).toLowerCase().includes(search.toLowerCase())),[search,qTrack]);
 const avg=attempts.length?Math.round(attempts.reduce((a,b)=>a+b.score,0)/attempts.length):0;
 const best=attempts.length?Math.max(...attempts.map(a=>a.score)):0;
 const saveProfile=(p:any)=>{setProfile(p);try{localStorage.setItem("if-profile",JSON.stringify(p));}catch{}};
 const words=answer.trim()?answer.trim().split(/\s+/).length:0;

 return <main className="wrap">
  <header className="top"><div className="logo">IF</div><div><b>InterviewForge</b><small>Tap. Speak. Get hired.</small></div><span className="pill">{QUESTIONS.length} questions</span></header>

  {tab==="Practice"&&<section>
   <div className="chips scroll">{TARGETS.map(t=><button key={t.name} className={target.name===t.name?"chip on":"chip"} onClick={()=>chooseTarget(t.name)}>{t.name}</button>)}</div>
   <p className="muted small">{target.note} · fresh practice questions, never live test answers.</p>
   <div className="chips scroll">{TRACKS.map(t=><button key={t} className={track===t?"chip on2":"chip"} onClick={()=>newQuestion(t)}>{t}</button>)}</div>

   <article className="card qcard">
    <div className="meta"><span>{q.track}</span><span>{q.difficulty}</span><span>{q.seconds}s</span></div>
    <h1>{q.q}</h1>
    <p className="checks">Interviewer checks: {q.checks}</p>
    <div className="controls">
     <button className="btn soft" onClick={hear}>🔊 Hear</button>
     <button className={listening?"btn danger":"btn soft"} onClick={speak}>{listening?"■ Stop":"🎙 Speak"}</button>
     <button className="btn soft" onClick={()=>{if(running){setUsed(Math.round((Date.now()-startedAt)/1000));setRunning(false);}else{setStartedAt(Date.now()-(q.seconds-left)*1000);setRunning(true);}}}>{running?"Pause":left<q.seconds?"Resume":"▶ Timer"} {fmt(left)}</button>
     <button className="btn ghost" onClick={()=>newQuestion()}>↻ New</button>
    </div>
    {speech&&<p className="notice">{speech}</p>}
    <div className="chips">{q.starters.map(s=><button key={s} className="starter" onClick={()=>setAnswer(a=>(a?a.replace(/\s+$/,"")+" ":"")+s.replace(/…$/," "))}>+ {s}</button>)}</div>
    <label className="label">Your answer <span>{words} words · aim ~{Math.round(q.seconds*1.7)}</span></label>
    <textarea value={answer} onChange={e=>setAnswer(e.target.value)} onFocus={()=>setFocused(true)} onBlur={()=>setTimeout(()=>setFocused(false),150)} rows={6} placeholder="Speak or type here. Answer first, then one real example, then close."/>
    <div className="actionbar"><button className="btn primary big" disabled={words<5} onClick={check}>Check my answer</button></div>
   </article>

   {fb&&<article className="card" id="feedback">
    <div className="scoreRow"><div className="ring" style={{background:`conic-gradient(var(--vio) ${fb.score*3.6}deg,#e8e4fb 0)`}}><span>{fb.score}</span></div>
    <div><h2>{fb.verdict}</h2><p className="muted">{fb.words} words · {fb.fillers} fillers{fb.pace?` · ${fb.pace} wpm`:""}</p></div></div>
    {fb.parts.map(p=><div key={p.label} className="bar"><span>{p.label}<small>{p.note}</small></span><div><i style={{width:`${p.points/p.max*100}%`}}/></div><b>{p.points}/{p.max}</b></div>)}
    <h3>What is good</h3><ul>{fb.strengths.map(s=><li key={s}>{s}</li>)}</ul>
    <h3>Fix next</h3><ul>{fb.fixes.map(s=><li key={s}>{s}</li>)}</ul>
    <h3>Stronger outline</h3><ol>{fb.outline.map(s=><li key={s}>{s}</li>)}</ol>
    <button className="btn primary big" disabled={aiBusy} onClick={askGemini}>{aiBusy?"Asking Gemini…":"✦ Get Gemini feedback"}</button>
    {aiMsg&&<p className="notice">{aiMsg}</p>}
    {ai&&<div className="ai"><h3>Gemini{ai.score!==null?` · ${ai.score}/100`:""}</h3>
      {ai.strengths.length>0&&<ul>{ai.strengths.map(s=><li key={s}>{s}</li>)}</ul>}
      {ai.fixes.length>0&&<><b>Fix next</b><ul>{ai.fixes.map(s=><li key={s}>{s}</li>)}</ul></>}
      {ai.improved&&<><b>Stronger version (your facts only)</b><p>{ai.improved}</p></>}
      {ai.followUp&&<button className="btn soft" onClick={()=>followUp(ai.followUp)}>Answer follow-up: {ai.followUp}</button>}
    </div>}
    {!ai&&q.followUps[0]&&<button className="btn soft wide" onClick={()=>followUp(q.followUps[0])}>Interviewer follow-up: {q.followUps[0]}</button>}
    <button className="btn ghost wide" onClick={()=>newQuestion()}>Next question →</button>
   </article>}
  </section>}

  {tab==="Questions"&&<section>
   <h1 className="h">Question bank</h1>
   <input className="search" list="qs" placeholder="Search questions or tracks…" value={search} onChange={e=>setSearch(e.target.value)}/>
   <datalist id="qs">{QUESTIONS.map(x=><option key={x.id} value={x.q}/>)}{TRACKS.map(t=><option key={t} value={t}/>)}</datalist>
   <div className="chips scroll">{["All",...TRACKS].map(t=><button key={t} className={qTrack===t?"chip on":"chip"} onClick={()=>setQTrack(t)}>{t}</button>)}</div>
   <p className="muted small">{filtered.length} questions · tap one to practise it</p>
   {filtered.map(x=><button key={x.id} className="qrow" onClick={()=>{load(x);setTab("Practice");}}><span><b>{x.q}</b><small>{x.track} · {x.difficulty} · {x.seconds}s · checks: {x.checks}</small></span><span>›</span></button>)}
  </section>}

  {tab==="Mock"&&<section>
   <h1 className="h">Mock interview</h1>
   <p className="muted">Real format: 5 questions for <b>{target.name}</b>, timer on, no hints, report at the end.</p>
   <div className="chips scroll">{TARGETS.map(t=><button key={t.name} className={target.name===t.name?"chip on":"chip"} onClick={()=>setTarget(t)}>{t.name}</button>)}</div>
   {!mockQs.length&&<button className="btn primary big" onClick={startMock}>Start 5-question mock</button>}
   {mockQs.length>0&&mockI<mockQs.length&&<article className="card qcard">
     <div className="meta"><span>Question {mockI+1} of {mockQs.length}</span><span>{mockQs[mockI].track}</span><span className={mockLeft<15?"red":""}>{fmt(mockLeft)}</span></div>
     <div className="progress"><i style={{width:`${mockI/mockQs.length*100}%`}}/></div>
     <h1>{mockQs[mockI].q}</h1>
     <textarea value={mockAns} onChange={e=>setMockAns(e.target.value)} onFocus={()=>setFocused(true)} onBlur={()=>setTimeout(()=>setFocused(false),150)} rows={6} placeholder="Answer like the real thing. No hints here."/>
     <div className="actionbar"><button className="btn primary big" onClick={mockNext}>{mockI===mockQs.length-1?"Finish mock":"Next question →"}</button></div>
   </article>}
   {mockQs.length>0&&mockI>=mockQs.length&&<article className="card">
     <h2>Mock report · average {Math.round(mockScores.reduce((a,b)=>a+b.score,0)/Math.max(1,mockScores.length))}/100</h2>
     {mockScores.map((m,i)=><div key={i} className="bar"><span>Q{i+1} {m.q.track}<small>{m.q.q}</small></span><div><i style={{width:`${m.score}%`}}/></div><b>{m.score}</b></div>)}
     {(()=>{const weak=[...mockScores].sort((a,b)=>a.score-b.score)[0];return weak?<><h3>Next practice plan</h3><p>Weakest: <b>{weak.q.track}</b> ({weak.score}/100). {weak.fb.fixes[0]}</p><button className="btn primary big" onClick={()=>{load(pick(QUESTIONS.filter(x=>x.track===weak.q.track)));setTab("Practice");}}>Practise {weak.q.track} now</button></>:null;})()}
     <button className="btn ghost wide" onClick={startMock}>New mock</button>
   </article>}
  </section>}

  {tab==="Progress"&&<section>
   <h1 className="h">Your progress</h1>
   <div className="stats"><div><b>{attempts.length}</b><span>attempts</span></div><div><b>{avg}</b><span>average</span></div><div><b>{best}</b><span>best</span></div></div>
   {TRACKS.map(t=>{const a=attempts.filter(x=>x.track===t);if(!a.length)return null;const av=Math.round(a.reduce((s,x)=>s+x.score,0)/a.length);return <div key={t} className="bar"><span>{t}<small>{a.length} attempts</small></span><div><i style={{width:`${av}%`}}/></div><b>{av}</b></div>;})}
   {!attempts.length&&<p className="muted">No attempts yet. Practise one question and your scores will show here, saved on this device.</p>}
   {attempts.slice(0,10).map(a=><div key={a.id} className="qrow static"><span><b>{a.question}</b><small>{a.track} · {new Date(a.at).toLocaleDateString()}</small></span><b>{a.score}</b></div>)}
   {attempts.length>0&&<button className="btn soft wide" onClick={()=>navigator.clipboard?.writeText(`InterviewForge: ${attempts.length} attempts, average ${avg}/100, best ${best}/100.`)}>Copy progress summary</button>}
  </section>}

  {tab==="Profile"&&<section>
   <h1 className="h">Your profile</h1><p className="muted">Tap only. Saved on this device.</p>
   <h3>Target</h3><div className="chips">{TARGETS.map(t=><button key={t.name} className={profile.target===t.name?"chip on":"chip"} onClick={()=>{saveProfile({...profile,target:t.name});chooseTarget(t.name);}}>{t.name}</button>)}</div>
   <h3>Level</h3><div className="chips">{LEVELS.map(l=><button key={l} className={profile.level===l?"chip on":"chip"} onClick={()=>saveProfile({...profile,level:l})}>{l}</button>)}</div>
   <h3>Skills</h3><div className="chips">{SKILLS.map(s=>{const on=profile.skills.includes(s);return <button key={s} className={on?"chip on2":"chip"} onClick={()=>saveProfile({...profile,skills:on?profile.skills.filter(x=>x!==s):[...profile.skills,s]})}>{on?"✓ ":""}{s}</button>;})}</div>
   <p className="notice">Gemini feedback needs GEMINI_API_KEY added in Vercel Environment Variables by the site owner, then a redeploy. Until then the free checker works.</p>
  </section>}

  {!focused&&<nav className="bottom">{(["Practice","Questions","Mock","Progress","Profile"] as Tab[]).map(t=><button key={t} className={tab===t?"on":""} onClick={()=>setTab(t)}><span>{t==="Practice"?"◎":t==="Questions"?"☰":t==="Mock"?"▶":t==="Progress"?"↗":"○"}</span>{t}</button>)}</nav>}
 </main>;
}
