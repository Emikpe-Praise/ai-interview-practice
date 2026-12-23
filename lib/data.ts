export const ROLES = [
  "Frontend Developer", "Software Engineer", "Customer Service", "Sales Representative",
  "Virtual Assistant", "Data Entry", "Teacher", "Nurse", "Accountant", "Marketing Officer",
  "Admin Officer", "Delivery Driver", "Electrician", "Graphic Designer", "Video Editor",
  "Receptionist", "Project Manager", "Intern / Entry Level",
] as const;

export const LEVELS = ["No experience yet", "Student / Intern", "0–1 years", "1–3 years", "3–5 years", "5+ years"];
export const TYPES = ["General", "Behavioural (STAR)", "Technical", "HR / Culture fit", "Salary & availability", "Tough questions"];
export const COMPANY_TYPES = ["Startup", "Remote company", "Bank / Finance", "School", "Hospital", "Agency", "Retail", "Government"];
export const SKILLS = ["JavaScript", "React", "Next.js", "TypeScript", "Python", "Excel", "Communication", "Customer care", "Sales", "Teamwork", "Problem solving", "Time management", "Teaching", "Accounting", "Design", "Video editing", "Driving", "Electrical work"];
export const STARTERS = [
  "In my previous role/project, the situation was…",
  "The task I was responsible for was…",
  "I took action by first…",
  "As a result, we achieved…",
  "What I learned from that was…",
  "A good example of this is…",
];
export const POPULAR = ["Tell me about yourself", "Why should we hire you?", "Your biggest weakness", "Salary expectation", "Why do you want this job?", "A difficult customer", "Working under pressure", "Where do you see yourself in 5 years?"];

export const ROLE_KEYWORDS: Record<string, string[]> = {
  "Frontend Developer": ["react", "javascript", "typescript", "responsive", "user", "component", "api", "performance", "css", "testing"],
  "Software Engineer": ["code", "testing", "debug", "api", "database", "git", "problem", "system", "performance", "team"],
  "Customer Service": ["customer", "listen", "resolve", "patience", "follow up", "satisfaction", "complaint", "calm"],
  "Sales Representative": ["customer", "target", "follow up", "relationship", "close", "revenue", "pipeline", "listen"],
  "Virtual Assistant": ["organise", "calendar", "email", "deadline", "tools", "communication", "prioritise", "accurate"],
  "Data Entry": ["accurate", "excel", "speed", "check", "deadline", "detail", "records"],
  "Teacher": ["students", "lesson", "explain", "patience", "assessment", "classroom", "progress"],
  "Nurse": ["patient", "care", "safety", "team", "records", "calm", "procedure"],
  "Accountant": ["records", "accuracy", "reconcile", "excel", "deadline", "report", "audit"],
  "Marketing Officer": ["audience", "campaign", "content", "results", "social media", "data", "growth"],
  "Admin Officer": ["organise", "records", "schedule", "communication", "deadline", "office"],
  "Delivery Driver": ["route", "safety", "time", "customer", "vehicle", "delivery", "check"],
  "Electrician": ["safety", "fault", "test", "wiring", "tools", "procedure", "repair"],
  "Graphic Designer": ["design", "client", "brand", "feedback", "deadline", "portfolio", "tools"],
  "Video Editor": ["edit", "deadline", "story", "feedback", "export", "footage", "sound"],
  "Receptionist": ["visitors", "phone", "schedule", "polite", "organise", "records"],
  "Project Manager": ["plan", "team", "deadline", "risk", "stakeholder", "budget", "deliver"],
  "Intern / Entry Level": ["learn", "team", "project", "responsibility", "feedback", "organise", "reliable"],
};

export type Question = { q: string; cat: string; roles: string[]; checks: string; frame: string };
const ALL = [...ROLES];
const Q = (q: string, cat: string, checks: string, frame: string, roles: string[] = ALL): Question => ({ q, cat, checks, frame, roles });

export const QUESTIONS: Question[] = [
  Q("Tell me about yourself.", "General", "Can you summarise who you are, what you do, and why you fit — in about 60–90 seconds?", "Present → Past proof → Why this role. End with what you bring, not your life story."),
  Q("Why do you want this job?", "General", "Do you know what the role really involves, and is your reason believable?", "Name 2 real things about the role/company, then connect them to your skills and goal."),
  Q("Why should we hire you?", "General", "Can you sell your value with proof, not just claims?", "Your 2–3 strongest relevant skills + one example with a result + how you will help them."),
  Q("What is your biggest strength?", "General", "Is it relevant, and can you prove it?", "Strength → real example → result → how it helps in this job."),
  Q("What is your biggest weakness?", "Tough questions", "Are you honest and improving, without naming a fatal flaw for the role?", "Real but manageable weakness → what you are doing about it → progress so far."),
  Q("Where do you see yourself in 5 years?", "HR / Culture fit", "Will you stay and grow, or leave quickly?", "Growth in this field, more responsibility, and skills you want to build here."),
  Q("Tell me about a time you faced a difficult problem. How did you solve it?", "Behavioural (STAR)", "Structured thinking and ownership.", "STAR: Situation → Task → Action (your steps) → Result with numbers if you can."),
  Q("Tell me about a time you worked under pressure.", "Behavioural (STAR)", "Calm prioritisation when time is short.", "STAR, and name how you prioritised: urgent first, communicate early."),
  Q("Tell me about a conflict with a teammate or customer. How did you handle it?", "Behavioural (STAR)", "Maturity, listening, no blaming.", "STAR: listen first, understand their side, agree a fix, result."),
  Q("Tell me about a mistake you made. What did you learn?", "Behavioural (STAR)", "Honesty and learning, not excuses.", "Own it quickly → fix → what you changed so it does not repeat."),
  Q("Tell me about a time you led a team or took initiative.", "Behavioural (STAR)", "Leadership at any level, even without a title.", "STAR: what you noticed, what you organised, who you involved, result."),
  Q("How do you handle tight deadlines?", "General", "Planning and communication habits.", "Break work down, start early, flag risks early, check quality before sending."),
  Q("How do you prioritise when everything feels urgent?", "General", "Judgement: impact and deadline first.", "Ask what matters most, list tasks, do high-impact first, update people."),
  Q("What do you know about our company?", "HR / Culture fit", "Did you research us at all?", "What they do, who they serve, one recent thing, and why it fits you. Research before the real interview."),
  Q("Why are you leaving / why did you leave your last role?", "Tough questions", "Positive framing, no bad-mouthing.", "Growth, new challenge, or fit — keep it short and forward-looking."),
  Q("What are your salary expectations?", "Salary & availability", "Are you realistic and flexible, with a researched range?", "Give a researched range, say it depends on the full package, stay flexible. Never name one fixed number first if you can avoid it."),
  Q("When can you start, and what hours can you work?", "Salary & availability", "Clear, honest availability.", "State your real start date and hours plainly. Do not promise hours you cannot keep."),
  Q("Are you comfortable working remotely and reporting your progress?", "HR / Culture fit", "Communication and self-management.", "Tools you use, how you update, how you ask for help early."),
  Q("How do you handle feedback or criticism?", "HR / Culture fit", "Coachability.", "Example: listened, asked questions, applied it, improved result."),
  Q("What would your previous manager/teacher say about you?", "General", "Self-awareness that matches your proof.", "Two strengths with a short example each."),
  Q("Describe a project you are proud of.", "Technical", "Depth: your role, choices, and result.", "Problem → your role → what you built/did → result → what you would improve."),
  Q("How do you learn a new tool or skill quickly?", "Technical", "Learning system, not just 'I learn fast'.", "Docs/tutorial → small practice project → apply it → ask for review."),
  Q("How do you check your work for errors before sending it?", "Technical", "Quality habits.", "Checklist, test the main cases, re-read, ask a second pair of eyes when it matters."),
  Q("Explain a technical idea to a non-technical person.", "Technical", "Clear communication.", "Simple words, one everyday example, check they understood."),
  Q("A customer is angry and shouting. What do you do first?", "Behavioural (STAR)", "Calm, listen, do not argue.", "Let them finish → apologise for the experience → repeat the problem back → fix or escalate → follow up.", ["Customer Service", "Sales Representative", "Receptionist", "Nurse", "Teacher"]),
  Q("How would you sell this product to a customer who says it is too expensive?", "Technical", "Value before price, listening.", "Ask what they need → show value for their problem → options → clear next step.", ["Sales Representative", "Marketing Officer"]),
  Q("How do you keep records accurate when you have a lot of data?", "Technical", "Accuracy system.", "Templates, double-check totals, spot checks, save/backup, flag anything unclear.", ["Data Entry", "Accountant", "Admin Officer", "Virtual Assistant"]),
  Q("How would you organise a busy calendar with clashing meetings?", "Technical", "Prioritisation and communication.", "Check importance, ask the owner, move the flexible one, confirm everyone.", ["Virtual Assistant", "Admin Officer", "Receptionist", "Project Manager"]),
  Q("A student is not understanding your lesson. What do you do?", "Technical", "Patience and different explanations.", "Check where they got lost, use a simpler example, let them try, praise progress.", ["Teacher"]),
  Q("How do you make a web page work well on mobile?", "Technical", "Responsive thinking.", "Mobile-first layout, flexible units, test small screens, touch targets, performance.", ["Frontend Developer", "Software Engineer"]),
  Q("How do you debug code that worked yesterday but fails today?", "Technical", "Systematic debugging.", "Reproduce → read the error → check recent changes → isolate → fix → test again.", ["Frontend Developer", "Software Engineer"]),
  Q("What makes a good team member?", "HR / Culture fit", "Collaboration values.", "Communicate early, do your part, help others, no surprises at deadlines."),
  Q("Do you have any questions for us?", "General", "Curiosity and seriousness. Never say 'no'.", "Ask about success in the first 3 months, the team, training, and next steps."),
  Q("What will you do in your first 30 days if we hire you?", "General", "A realistic starter plan.", "Learn the work and people → deliver small wins → ask for feedback → take on more."),
  Q("Tell me about a time you missed a deadline.", "Tough questions", "Ownership and prevention.", "STAR + what you changed: earlier starts, reminders, flagging risk sooner."),
  Q("How do you stay motivated when work is repetitive?", "HR / Culture fit", "Reliability.", "Routine, targets, quality checks, remembering who the work helps."),
];
