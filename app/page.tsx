"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { ROLES, LEVELS, TYPES, COMPANY_TYPES, SKILLS, STARTERS, POPULAR, QUESTIONS, type Question } from "@/lib/data";
import { scoreAnswer, type Feedback, type Attempt } from "@/lib/logic";

const TABS = [
  { id: "Practice", icon: "◉" }, { id: "Questions", icon: "≣" }, { id: "Mock", icon: "▶" },
  { id: "Progress", icon: "↗" }, { id: "Profile", icon: "◎" },
] as const;
type Tab = (typeof TABS)[number]["id"];
const load = <T,>(k: string, fb: T): T => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch { return fb; } };

function Chips({ items, value, onPick }: { items: readonly string[]; value: string; onPick: (v: string) => void }) {
  const cur = value.split(",").map((x) => x.trim().toLowerCase());
  return <div className="chips">{items.map((x) => {
    const on = cur.includes(x.toLowerCase()) || value === x;
    return <button type="button" key={x} className={on ? "chip on" : "chip"} onClick={() => onPick(x)}>{on ? "✓ " : "＋ "}{x}</button>;
  })}</div>;
}
function Suggest({ value, set, items, placeholder }: { value: string; set: (v: string) => void; items: string[]; placeholder: string }) {
  const [open, setOpen] = useState(false);
  const list = items.filter((x) => x.toLowerCase().includes(value.toLowerCase())).slice(0, 8);
  return <div className="suggest"><input value={value} placeholder={placeholder} onFocus={() => setOpen(true)}
    onBlur={() => setTimeout(() => setOpen(false), 150)} onChange={(e) => { set(e.target.value); setOpen(true); }} />
    {open && list.length > 0 && <div className="drop">{list.map((x) =>
      <button type="button" key={x} onMouseDown={() => { set(x); setOpen(false); }}>⌕ {x}</button>)}</div>}</div>;
}
function FeedbackView({ f }: { f: Feedback }) {
  return <div className="card">
    <div className="scoreRing" style={{ ["--p" as string]: f.score }}><div><span><b>{f.score}</b><br /><small>/ 100</small></span></div></div>
    <h3 style={{ textAlign: "center", margin: "12px 0 4px" }}>{f.verdict}</h3>
    <p className="mut" style={{ textAlign: "center", marginTop: 0 }}>{f.words} words · about {Math.max(15, Math.round(f.words / 2.2))} seconds spoken</p>
    {f.parts.map((p) => <div className="part" key={p.label}><b>{p.label}</b>
      <div className="bar"><i style={{ width: `${(p.points / p.max) * 100}%` }} /></div>
      <span>{p.points}/{p.max}</span><small>{p.note}</small></div>)}
    <div className="verdict green"><b>What is good</b><ul>{f.strengths.map((s) => <li key={s}>{s}</li>)}</ul></div>
    <div className="verdict amber"><b>Fix next</b><ul>{f.fixes.map((s) => <li key={s}>{s}</li>)}</ul></div>
    <div className="verdict violetbox"><b>Stronger structure — fill in your own true example</b>
      <ol>{f.outline.map((s) => <li key={s}>{s}</li>)}</ol></div>
  </div>;
}

export default function Home() {
  const [tab, setTab] = useState<Tab>("Practice");
  const [role, setRole] = useState<string>("Frontend Developer");
  const [level, setLevel] = useState("Student / Intern");
  const [type, setType] = useState("General");
  const [company, setCompany] = useState("Remote company");
  const [question, setQuestion] = useState<Question>(QUESTIONS[0]);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [aiText, setAiText] = useState(""); const [aiMsg, setAiMsg] = useState("");
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [profile, setProfile] = useState({ role: "", level: "", skills: "", confidence: "", goal: "" });
  const [search, setSearch] = useState(""); const [cat, setCat] = useState("All");
  const [seconds, setSeconds] = useState(90); const [left, setLeft] = useState(90); const [running, setRunning] = useState(false);
  const [listening, setListening] = useState(false);
  const [mock, setMock] = useState<Question[] | null>(null); const [mockIdx, setMockIdx] = useState(0);
  const [mockScores, setMockScores] = useState<number[]>([]); const [mockDone, setMockDone] = useState(false);
  const recog = useRef<any>(null);

  useEffect(() => { setAttempts(load("if-attempts", [])); setProfile(load("if-profile", profile)); }, []); // eslint-disable-line
  useEffect(() => { if (attempts.length || localStorage.getItem("if-attempts")) localStorage.setItem("if-attempts", JSON.stringify(attempts)); }, [attempts]);
  useEffect(() => { localStorage.setItem("if-profile", JSON.stringify(profile)); }, [profile]);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setLeft((s) => { if (s <= 1) { setRunning(false); return 0; } return s - 1; }), 1000);
    return () => clearInterval(t);
  }, [running]);

  const pool = useMemo(() => QUESTIONS.filter((q) =>
    (type === "General" || q.cat === type) && q.roles.includes(role)), [type, role]);
  const bank = useMemo(() => QUESTIONS.filter((q) =>
    (cat === "All" || q.cat === cat) &&
    (q.q + q.cat).toLowerCase().includes(search.toLowerCase())), [cat, search]);
  const avg = attempts.length ? Math.round(attempts.reduce((a, x) => a + x.score, 0) / attempts.length) : 0;
  const best = attempts.length ? Math.max(...attempts.map((x) => x.score)) : 0;
  const days = new Set(attempts.map((x) => new Date(x.at).toDateString())).size;

  const pickQuestion = (q?: Question) => {
    const list = pool.length ? pool : QUESTIONS;
    setQuestion(q || list[Math.floor(Math.random() * list.length)]);
    setAnswer(""); setFeedback(null); setAiText(""); setAiMsg(""); setLeft(seconds); setRunning(false);
  };
  const check = (saveIt = true) => {
    const f = scoreAnswer(answer, role); setFeedback(f); setRunning(false);
    if (saveIt && answer.trim()) setAttempts([{ id: crypto.randomUUID(), at: Date.now(), role, question: question.q, score: f.score, words: f.words }, ...attempts]);
    return f;
  };
  const askAi = async () => {
    setAiMsg("Asking AI…"); setAiText("");
    try {
      const r = await fetch("/api/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: question.q, answer, role }) });
      const d = await r.json();
      if (!r.ok) { setAiMsg(d.error || "AI feedback is not available yet. The free checker still works."); return; }
      setAiMsg(`${d.provider} feedback:`); setAiText(d.text);
    } catch { setAiMsg("AI feedback is not available yet. The free checker still works."); }
  };
  const speak = () => { try { const u = new SpeechSynthesisUtterance(question.q); u.rate = 0.95; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { /* not supported */ } };
  const dictate = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { setAiMsg("Voice typing is not supported in this browser. You can type, or use your keyboard microphone."); return; }
    if (listening) { recog.current?.stop(); setListening(false); return; }
    const r = new SR(); r.lang = "en-NG"; r.interimResults = false; recog.current = r;
    r.onresult = (e: any) => setAnswer((a) => `${a} ${e.results[0][0].transcript}`.trim());
    r.onend = () => setListening(false); r.onerror = () => setListening(false);
    r.start(); setListening(true);
  };
  const startMock = () => {
    const shuffled = [...QUESTIONS.filter((q) => q.roles.includes(role))].sort(() => Math.random() - 0.5).slice(0, 5);
    setMock(shuffled); setMockIdx(0); setMockScores([]); setMockDone(false);
    setQuestion(shuffled[0]); setAnswer(""); setFeedback(null); setLeft(seconds); setTab("Mock");
  };
  const mockNext = () => {
    const f = check(); const scores = [...mockScores, f.score]; setMockScores(scores);
    if (!mock || mockIdx + 1 >= mock.length) { setMockDone(true); return; }
    setMockIdx(mockIdx + 1); setQuestion(mock[mockIdx + 1]); setAnswer(""); setFeedback(null); setLeft(seconds);
  };
  const toggleProfileSkill = (v: string) => {
    const cur = profile.skills.split(",").map((x) => x.trim()).filter(Boolean);
    const has = cur.some((x) => x.toLowerCase() === v.toLowerCase());
    setProfile({ ...profile, skills: has ? cur.filter((x) => x.toLowerCase() !== v.toLowerCase()).join(", ") : [...cur, v].join(", ") });
  };
  const copySummary = async () => {
    const text = `InterviewForge progress\nAttempts: ${attempts.length}\nAverage score: ${avg}/100\nBest score: ${best}/100\nPractice days: ${days}\nLatest: ${attempts.slice(0, 5).map((a) => `${a.score}/100 — ${a.question}`).join("\n")}`;
    try { await navigator.clipboard.writeText(text); alert("Progress summary copied."); } catch { alert(text); }
  };

  const practiceCard = (inMock = false) => <>
    <div className="qcard"><span className="cat">{question.cat} · {role} · {level}</span>
      <h2>{question.q}</h2><p>What they are checking: {question.checks}</p>
      <p style={{ marginTop: 8 }}><b style={{ color: "#ffd9a8" }}>Answer frame:</b> {question.frame}</p></div>
    <div className="card">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <span className={left <= 10 && running ? "timer low" : "timer"}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</span>
        <div className="row">
          {[60, 90, 120].map((s) => <button key={s} className={seconds === s ? "chip on" : "chip"}
            onClick={() => { setSeconds(s); setLeft(s); setRunning(false); }}>{s}s</button>)}
        </div>
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <button className="btn violet" onClick={() => { if (left === 0) setLeft(seconds); setRunning(!running); }}>{running ? "Pause timer" : "Start timer"}</button>
        <button className="btn" onClick={speak}>🔊 Hear question</button>
        <button className="btn" onClick={dictate}>{listening ? "■ Stop voice" : "🎙 Speak answer"}</button>
        {!inMock && <button className="btn" onClick={() => pickQuestion()}>↻ New question</button>}
      </div>
      <label>Tap a starter — no typing stress</label>
      <div className="chips">{STARTERS.map((s) => <button key={s} className="chip"
        onClick={() => setAnswer((a) => (a ? `${a} ${s} ` : `${s} `))}>＋ {s}</button>)}</div>
      <label>Your answer ({answer.trim() ? answer.trim().split(/\s+/).length : 0} words · aim 80–220)</label>
      <textarea value={answer} onChange={(e) => setAnswer(e.target.value)}
        placeholder="Speak or type here. Use one real example: situation, your action, result. Never invent experience." />
      <div className="row" style={{ marginTop: 12 }}>
        {inMock
          ? <button className="btn primary" disabled={!answer.trim()} onClick={mockNext}>{mock && mockIdx + 1 >= mock.length ? "Finish mock ✓" : "Score & next →"}</button>
          : <><button className="btn primary" disabled={!answer.trim()} onClick={() => check()}>Check my answer ✓</button>
            <button className="btn violet" disabled={!answer.trim()} onClick={askAi}>Ask AI feedback</button></>}
      </div>
      {aiMsg && <p className="mut">{aiMsg}</p>}
      {aiText && <div className="verdict violetbox" style={{ whiteSpace: "pre-wrap" }}>{aiText}</div>}
    </div>
    {feedback && !inMock && <FeedbackView f={feedback} />}
  </>;

  return <div>
    <header className="hero">
      <div className="brand"><span className="logo">◉</span>
        <div><b>InterviewForge</b><small>AI interview practice</small></div>
        <span className="free">Free checker</span></div>
      <h1>Tap. Speak. <span>Get hired.</span></h1>
      <p>Pick a role, answer out loud, and get honest STAR feedback in seconds. Suggestions everywhere, so typing is never the hard part.</p>
      <div className="stats">
        <div><b>{attempts.length}</b><small>answers practised</small></div>
        <div><b>{avg || "—"}</b><small>average score</small></div>
        <div><b>{best || "—"}</b><small>best score</small></div>
      </div>
    </header>

    <main className="wrap">
      {tab === "Practice" && <>
        <div className="card"><b>1 · What interview are you preparing for?</b>
          <label>Role — tap one</label><Chips items={ROLES} value={role} onPick={(v) => { setRole(v); }} />
          <label>Your level</label><Chips items={LEVELS} value={level} onPick={setLevel} />
          <label>Question type</label><Chips items={TYPES} value={type} onPick={setType} />
          <label>Company type</label><Chips items={COMPANY_TYPES} value={company} onPick={setCompany} />
          <div className="row" style={{ marginTop: 8 }}>
            <button className="btn primary" onClick={() => pickQuestion()}>Give me a question →</button>
            <button className="btn" onClick={startMock}>▶ 5-question mock</button>
          </div>
          <label>Popular questions — one tap</label>
          <div className="chips">{POPULAR.map((p) => <button key={p} className="chip" onClick={() => {
            const found = QUESTIONS.find((q) => q.q.toLowerCase().includes(p.replace("?", "").toLowerCase().slice(0, 18)));
            if (found) pickQuestion(found);
          }}>{p}</button>)}</div>
        </div>
        <b style={{ paddingLeft: 4 }}>2 · Answer it</b>
        {practiceCard()}
      </>}

      {tab === "Questions" && <>
        <div className="card"><b>Question bank — {bank.length} shown</b>
          <label>Search — tap or type</label>
          <Suggest value={search} set={setSearch} items={QUESTIONS.map((q) => q.q)} placeholder="e.g. weakness, salary, pressure…" />
          <label>Category</label>
          <Chips items={["All", ...TYPES]} value={cat} onPick={setCat} />
          <div className="cats" style={{ marginTop: 10 }}>
            {TYPES.map((t) => <button key={t} onClick={() => setCat(t)}>{t}<br />
              <small>{QUESTIONS.filter((q) => q.cat === t).length} questions</small></button>)}
          </div>
        </div>
        {bank.map((q) => <div className="card" key={q.q}>
          <span className="pill">{q.cat}</span>
          <h3 style={{ margin: "8px 0" }}>{q.q}</h3>
          <p className="mut" style={{ margin: "4px 0" }}><b>Checking:</b> {q.checks}</p>
          <p className="mut" style={{ margin: "4px 0" }}><b>Frame:</b> {q.frame}</p>
          <button className="btn primary" style={{ marginTop: 8 }} onClick={() => { pickQuestion(q); setTab("Practice"); }}>Practise this →</button>
        </div>)}
        {!bank.length && <div className="card">No questions match. Tap “All” above.</div>}
      </>}

      {tab === "Mock" && <>
        {!mock && <div className="card"><b>Mock interview</b>
          <p className="mut">5 questions for {role}, one after another, scored like the real thing. Use the timer and speak out loud.</p>
          <label>Role</label><Chips items={ROLES} value={role} onPick={setRole} />
          <button className="btn primary" onClick={startMock}>Start mock interview ▶</button></div>}
        {mock && !mockDone && <>
          <div className="card" style={{ marginBottom: 0 }}><b>Question {mockIdx + 1} of {mock.length}</b>
            <div className="progressSteps">{mock.map((_, i) => <i key={i} className={i <= mockIdx ? "done" : ""} />)}</div>
            <small>Scores so far: {mockScores.length ? mockScores.join(" · ") : "none yet"}</small></div>
          {practiceCard(true)}
        </>}
        {mock && mockDone && <div className="card" style={{ textAlign: "center" }}>
          <div className="scoreRing" style={{ ["--p" as string]: Math.round(mockScores.reduce((a, b) => a + b, 0) / Math.max(1, mockScores.length)) }}>
            <div><span><b>{Math.round(mockScores.reduce((a, b) => a + b, 0) / Math.max(1, mockScores.length))}</b><br /><small>mock avg</small></span></div></div>
          <h3>Mock complete</h3>
          <p className="mut">Per question: {mockScores.map((s, i) => `Q${i + 1} ${s}`).join(" · ")}</p>
          <p>{mockScores.every((s) => s >= 60) ? "Consistent. Now practise the same answers out loud until they feel natural."
            : "Good start. Re-practise your lowest question first — that is where the marks are."}</p>
          <div className="row" style={{ justifyContent: "center" }}>
            <button className="btn primary" onClick={startMock}>New mock ▶</button>
            <button className="btn" onClick={() => setTab("Progress")}>See progress ↗</button>
          </div></div>}
      </>}

      {tab === "Progress" && <>
        <div className="card"><b>Your progress</b>
          <div className="stats" style={{ marginTop: 14 }}>
            <div style={{ background: "#f1edff" }}><b>{attempts.length}</b><small>attempts</small></div>
            <div style={{ background: "#fff1e8" }}><b>{avg || "—"}</b><small>average</small></div>
            <div style={{ background: "#ecfdf3" }}><b>{days}</b><small>practice days</small></div>
          </div>
          {attempts.length > 0 && <>
            <label>Last 10 scores</label>
            <div style={{ display: "flex", gap: 6, alignItems: "flex-end", height: 90 }}>
              {[...attempts].slice(0, 10).reverse().map((a) => <div key={a.id} title={`${a.score}`}
                style={{ flex: 1, height: `${Math.max(8, a.score)}%`, borderRadius: 8, background: "linear-gradient(180deg,#ff7a59,#6c4cf1)" }} />)}
            </div>
            <div className="row" style={{ marginTop: 14 }}>
              <button className="btn" onClick={copySummary}>Copy progress summary</button>
              <button className="btn" onClick={() => { if (confirm("Delete all practice history on this device?")) setAttempts([]); }}>Delete history</button>
            </div>
          </>}
          {!attempts.length && <p className="mut">Nothing yet. Answer one question in Practice and your scores will appear here. Saved on this device only.</p>}
        </div>
        {attempts.slice(0, 20).map((a) => <div className="card" key={a.id} style={{ padding: "6px 20px" }}>
          <div className="history"><span><b>{a.question}</b><br /><small>{a.role} · {new Date(a.at).toLocaleDateString()} · {a.words} words</small></span>
            <b style={{ fontSize: 22 }}>{a.score}</b></div></div>)}
      </>}

      {tab === "Profile" && <div className="card"><b>Your profile</b>
        <p className="mut">Tap to choose. Saved on this device — it helps you pick the right practice.</p>
        <label>Target role</label><Chips items={ROLES} value={profile.role} onPick={(v) => { setProfile({ ...profile, role: v }); setRole(v); }} />
        <label>Your level</label><Chips items={LEVELS} value={profile.level} onPick={(v) => setProfile({ ...profile, level: v })} />
        <label>Your skills — tap all that are true</label><Chips items={SKILLS} value={profile.skills} onPick={toggleProfileSkill} />
        <label>Confidence right now</label>
        <Chips items={["Nervous", "Okay", "Confident", "Very confident"]} value={profile.confidence} onPick={(v) => setProfile({ ...profile, confidence: v })} />
        <label>Interview coming up?</label>
        <Chips items={["This week", "Next week", "This month", "Just practising"]} value={profile.goal} onPick={(v) => setProfile({ ...profile, goal: v })} />
        <div className="verdict violetbox"><b>Your plan:</b> practise 3 answers a day for {profile.role || role}.
          {profile.goal && profile.goal !== "Just practising" ? ` Interview ${profile.goal.toLowerCase()} — do one full mock every other day.` : " One mock a week keeps you sharp."}
          {" "}Always use real examples. Never invent experience.</div>
        <button className="btn primary" onClick={() => setTab("Practice")}>Start practising →</button>
      </div>}
    </main>

    <nav className="bottomTabs" aria-label="Main">
      {TABS.map((t) => <button key={t.id} className={tab === t.id ? "on" : ""} onClick={() => setTab(t.id)}>
        <span className="tabIcon">{t.icon}</span><small>{t.id}</small></button>)}
    </nav>
  </div>;
}
