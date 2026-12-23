import { NextResponse } from "next/server";

// Optional real-AI feedback. Works free with no keys: the client falls back
// to the built-in checker. Keys are server-only env vars, never sent to the browser.
export async function POST(req: Request) {
  const { question, answer, role } = await req.json().catch(() => ({}));
  if (!question || !answer) return NextResponse.json({ error: "Question and answer are needed." }, { status: 400 });
  const prompt = `You are a kind, honest interview coach. Role: ${role || "general"}. Question: "${String(question).slice(0, 500)}" Candidate answer: "${String(answer).slice(0, 4000)}" Reply in plain simple English with: 1) Score /100, 2) What is good (2 bullets), 3) Fix next (3 bullets), 4) A stronger structure outline using placeholders like [your example] — never invent experience for the candidate. Keep it under 220 words.`;

  const gemini = process.env.GEMINI_API_KEY;
  const groq = process.env.GROQ_API_KEY;
  try {
    if (gemini) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${gemini}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      });
      const d = await r.json();
      const text = d?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return NextResponse.json({ provider: "Gemini", text });
    }
    if (groq) {
      const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${groq}` },
        body: JSON.stringify({ model: "llama-3.3-70b-versatile", messages: [{ role: "user", content: prompt }] }),
      });
      const d = await r.json();
      const text = d?.choices?.[0]?.message?.content;
      if (text) return NextResponse.json({ provider: "Groq", text });
    }
  } catch { /* fall through to plain message */ }
  return NextResponse.json({ error: "AI feedback is not connected yet. The free checker below still works." }, { status: 501 });
}
