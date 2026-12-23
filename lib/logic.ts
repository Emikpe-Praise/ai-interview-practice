import { ROLE_KEYWORDS } from "./data";

export type Feedback = {
  score: number;
  verdict: string;
  parts: { label: string; points: number; max: number; note: string }[];
  strengths: string[];
  fixes: string[];
  outline: string[];
  words: number;
  fillers: number;
};

const has = (t: string, words: string[]) => words.some((w) => t.includes(w));

export function scoreAnswer(answer: string, role: string): Feedback {
  const text = answer.trim();
  const lower = ` ${text.toLowerCase()} `;
  const words = text ? text.split(/\s+/).length : 0;
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 2).length;
  const fillers = (lower.match(/\b(um+|uh+|erm|like,|you know|actually actually)\b/g) || []).length;
  const keywords = ROLE_KEYWORDS[role] || [];
  const matched = keywords.filter((k) => lower.includes(k));
  const hasNumber = /\d|%|percent|₦|\$/.test(text);
  const star = {
    situation: has(lower, ["situation", "when i", "at my", "in my previous", "we had", "there was", "one time", "example"]),
    task: has(lower, ["my task", "responsible", "i needed to", "goal was", "asked to", "had to"]),
    action: has(lower, ["i did", "i took", "i started", "i created", "i built", "i organised", "i organized", "i spoke", "i checked", "i decided", "first,", "then i"]),
    result: has(lower, ["result", "achieved", "improved", "increased", "reduced", "completed", "delivered", "learned", "as a result", "in the end"]),
  };
  const starCount = Object.values(star).filter(Boolean).length;

  const lengthPts = words === 0 ? 0 : words < 40 ? 6 : words < 80 ? 12 : words <= 220 ? 20 : words <= 320 ? 15 : 10;
  const starPts = starCount * 6; // max 24
  const proofPts = (hasNumber ? 10 : 0) + (has(lower, ["example", "project", "previous", "when i"]) ? 8 : 0);
  const rolePts = Math.min(18, matched.length * 4);
  const clarityPts = Math.max(0, Math.min(12, sentences >= 4 ? 12 : sentences * 3) - Math.min(6, fillers * 2));
  const closePts = has(lower, ["learned", "that is why", "this role", "your team", "i would bring", "going forward", "in summary"]) ? 8 : words > 60 ? 4 : 0;
  const score = Math.min(100, lengthPts + starPts + proofPts + rolePts + clarityPts + closePts);

  const strengths: string[] = [];
  const fixes: string[] = [];
  if (words >= 80 && words <= 220) strengths.push("Good length — detailed without rambling.");
  if (starCount >= 3) strengths.push("Clear STAR structure: situation, action and result are visible.");
  if (hasNumber) strengths.push("You used a number/result — interviewers trust proof.");
  if (matched.length >= 3) strengths.push(`Relevant role words used: ${matched.slice(0, 5).join(", ")}.`);
  if (fillers === 0 && words > 40) strengths.push("Clean delivery on paper — no filler words spotted.");
  if (!strengths.length) strengths.push("You started — now build the answer with the outline below.");

  if (words < 80) fixes.push("Too short. Aim for 80–220 words (about 60–90 seconds spoken). Add one real example.");
  if (words > 320) fixes.push("Too long. Cut to the strongest example and finish with the result.");
  if (!star.situation) fixes.push("Open with the situation: where, when, and what the problem was.");
  if (!star.action) fixes.push("Say exactly what YOU did, step by step — not just what the team did.");
  if (!star.result) fixes.push("End with the result: what changed, and what you learned.");
  if (!hasNumber) fixes.push("Add one honest number if you can: time saved, people helped, tasks done, score, or % improvement. Never invent it.");
  if (matched.length < 3) fixes.push(`Use words from the job itself, e.g. ${keywords.slice(0, 4).join(", ")}.`);
  if (fillers > 2) fixes.push(`Filler words spotted (${fillers}). Pause instead of saying "um" or "like".`);
  if (!fixes.length) fixes.push("Strong answer. Practise saying it out loud inside 90 seconds.");

  return {
    score,
    verdict: score >= 80 ? "Interview-ready" : score >= 60 ? "Good — polish it" : score >= 40 ? "Getting there" : "Needs work — use the outline",
    parts: [
      { label: "Length", points: lengthPts, max: 20, note: `${words} words (aim 80–220)` },
      { label: "STAR structure", points: starPts, max: 24, note: `${starCount}/4 parts found` },
      { label: "Proof / example", points: proofPts, max: 18, note: hasNumber ? "Number/result included" : "No number yet" },
      { label: "Role relevance", points: rolePts, max: 18, note: matched.length ? matched.slice(0, 5).join(", ") : "No role keywords yet" },
      { label: "Clarity", points: clarityPts, max: 12, note: `${sentences} sentences, ${fillers} fillers` },
      { label: "Strong close", points: closePts, max: 8, note: closePts >= 8 ? "Links back to the role" : "End by linking to this job" },
    ],
    strengths,
    fixes,
    outline: [
      "1. Situation — “In [place/project], the problem was…”",
      "2. Task — “I was responsible for…”",
      "3. Action — “First I… then I… I checked…”",
      "4. Result — “As a result, [honest number/outcome]. I learned…”",
      "5. Link — “That is why I would bring [skill] to this role.”",
    ],
    words,
    fillers,
  };
}

export type Attempt = { id: string; at: number; role: string; question: string; score: number; words: number };
