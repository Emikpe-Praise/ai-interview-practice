# InterviewForge — AI Interview Practice

Modern, mobile-first interview practice website. Free to run.

## What it does
- **Practice** — tap a role, level, question type and company type (suggestions everywhere, no typing stress), get a question, hear it read aloud, answer by voice or typing, with a 60/90/120s timer.
- **Honest feedback** — built-in free checker scores length, STAR structure, proof/numbers, role keywords, clarity and closing, with strengths, fixes and a fill-in outline. It never invents experience for the user.
- **Questions** — searchable bank with category cards; every question shows what the interviewer is checking and an answer frame.
- **Mock** — 5-question timed mock interview with per-question scores and a final average.
- **Progress** — attempts, average, best, practice days and score chart, saved on the device (localStorage). Copy a readable summary.
- **Profile** — tap-only setup: target role, level, skills, confidence, interview timing, plus a simple practice plan.
- Bottom tab navigation, dark-mode support, neutral examples only.

## AI feedback (optional)
The free checker works with **zero keys and zero cost**.
For real AI feedback, add ONE server-only key in Vercel → Settings → Environment Variables:
- `GEMINI_API_KEY` or `GROQ_API_KEY` (see `.env.example` — names only, never commit values)

Without a key, "Ask AI feedback" says plainly that AI is not connected yet and the free checker still works.

## Run locally
```bash
npm install
npm run build
npm start
```

## Deploy (free)
1. Push this folder to a new GitHub repo, e.g. `Emikpe-Praise/ai-interview-practice` (main branch).
2. Vercel → Add New Project → import that repo → Deploy (Next.js is auto-detected, no settings to change).
3. Optional: add `GEMINI_API_KEY` or `GROQ_API_KEY` in Vercel Environment Variables, then redeploy.
4. Verify: bottom tabs work, a Practice answer scores, Search suggestions appear, Mock completes.

Voice input uses the browser's built-in speech recognition where supported; otherwise the keyboard microphone or typing works. Question read-aloud uses browser text-to-speech. Both are free.
