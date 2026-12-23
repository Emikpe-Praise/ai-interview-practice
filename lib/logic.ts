import type { Question } from "./data";
export type Feedback={score:number;verdict:string;parts:{label:string;points:number;max:number;note:string}[];strengths:string[];fixes:string[];outline:string[];words:number;fillers:number;pace:number|null;matched:string[];missing:string[]};
export type Attempt={id:string;at:number;track:string;question:string;score:number;words:number};
const FILLER=/\b(um+|uh+|erm+|you know|like,|actually actually|basically basically)\b/gi;
export function scoreAnswer(answer:string,q:Question,secondsUsed=0):Feedback{
 const text=answer.trim();const lower=` ${text.toLowerCase()} `;
 const words=text?text.split(/\s+/).length:0;
 const sentences=text.split(/[.!?]+/).filter(s=>s.trim().length>2).length;
 const fillers=(text.match(FILLER)||[]).length;
 const hit=(k:string)=>{const parts=k.toLowerCase().split(/[^a-z0-9]+/).filter(w=>w.length>2);return parts.length>0&&parts.every(w=>lower.includes(w.slice(0,Math.max(4,w.length-2))));};
 const matched=q.keywords.filter(hit);
 const missing=q.keywords.filter(k=>!hit(k));
 const targetWords=Math.round(q.seconds*1.7); // concise spoken answer
 const ratio=words/Math.max(1,targetWords);
 const lengthPts=words===0?0:ratio<0.2?6:ratio<0.4?13:ratio<=1.6?20:ratio<=2.2?15:10;
 const directPts=/^(yes|no|first|i would|i will|the|my|it|that|because|start|split|look|check|measure|e |abeg)/i.test(text)?10:words>30?6:words>0?3:0;
 const evidencePts=Math.min(20,(matched.length>=2?8:matched.length*4)+(/\d|%|example|for instance|when i|project/.test(lower)?8:0)+(sentences>=4?4:sentences));
 const reasoningPts=Math.min(20,(/(because|so|therefore|then|first|next|finally|however|but|if)/.test(lower)?10:0)+(sentences>=3?6:sentences*2)+(/(check|test|verify|prove|measure|sanity)/.test(lower)?4:0));
 const relevancePts=Math.min(18,matched.length*3);
 const clarityPts=Math.max(0,Math.min(12,(sentences>=4?12:sentences*3))-Math.min(6,fillers*2));
 const score=Math.min(100,lengthPts+directPts+evidencePts+reasoningPts+relevancePts+clarityPts-8); // parts max sum 108, normalise below
 const finalScore=Math.max(0,Math.min(100,Math.round(score*100/108)));
 const pace=secondsUsed>5&&words>0?Math.round(words/(secondsUsed/60)):null;
 const strengths:string[]=[];const fixes:string[]=[];
 if(ratio>=0.4&&ratio<=1.6)strengths.push(`Good length for ${q.seconds}s — about ${words} words.`);
 if(matched.length>=3)strengths.push(`You covered key points: ${matched.slice(0,5).join(", ")}.`);
 if(fillers===0&&words>40)strengths.push("Clean delivery — no filler words spotted.");
 if(pace&&pace>=110&&pace<=160)strengths.push(`Speaking pace ${pace} wpm — easy to follow.`);
 if(!strengths.length)strengths.push("You started. Now use the outline and answer again.");
 if(words<targetWords*0.5)fixes.push(`Too short. Aim near ${targetWords} words for ${q.seconds} seconds. Add one concrete example or step.`);
 if(words>targetWords*1.8)fixes.push("Too long. Cut to the strongest points and finish cleanly.");
 if(missing.length)fixes.push(`Missing key points: ${missing.slice(0,4).join(", ")}. Work one or two in naturally.`);
 if(fillers>2)fixes.push(`${fillers} filler words spotted. Pause silently instead.`);
 if(pace&&pace>170)fixes.push(`Pace ${pace} wpm is fast. Slow down at key points.`);
 if(pace&&pace<90)fixes.push(`Pace ${pace} wpm is slow. Keep sentences shorter and moving.`);
 if(sentences<3&&words>20)fixes.push("Break it into short sentences: answer, evidence, close.");
 if(!fixes.length)fixes.push("Strong. Say it out loud once more inside the time.");
 return{score:finalScore,verdict:finalScore>=80?"Interview-ready":finalScore>=60?"Good — polish it":finalScore>=40?"Getting there":"Needs work — use the outline",
 parts:[{label:"Length for time",points:lengthPts,max:20,note:`${words} words, aim ~${targetWords}`},{label:"Direct opening",points:directPts,max:10,note:directPts>=10?"Answer first":"Start with the answer"},{label:"Evidence / example",points:evidencePts,max:20,note:matched.length?matched.slice(0,4).join(", "):"No key points yet"},{label:"Reasoning steps",points:reasoningPts,max:20,note:`${sentences} sentences`},{label:"Track relevance",points:relevancePts,max:18,note:`${matched.length}/${q.keywords.length} key points`},{label:"Clarity & fillers",points:clarityPts,max:12,note:`${fillers} fillers${pace?`, ${pace} wpm`:""}`}],
 strengths,fixes,outline:q.outline,words,fillers,pace,matched,missing};
}
