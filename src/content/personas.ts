// Draft copy for the "who it's for" section (#110). Every claim here repeats something the site already says
// (3 months, live evenings, 100% online, no experience needed, projects, career support); review with content
// before it is treated as final.

export type Persona = { readonly label: string; readonly headline: string; readonly body: string };

export const PERSONAS: readonly Persona[] = [
  {
    label: "Career changers",
    headline: "Switching fields with zero coding background",
    body: "No experience is needed: every track starts from the fundamentals, and you finish with real projects to show for it.",
  },
  {
    label: "Students",
    headline: "Already studying, building skills on the side",
    body: "Classes are live in the evenings and fully online, so they sit alongside your lectures and coursework.",
  },
  {
    label: "Full-time workers",
    headline: "Evening classes fit around your 9-5",
    body: "Three months of live evening sessions with practitioners, so you can learn new skills without leaving your job.",
  },
  {
    label: "Parents",
    headline: "Flexible enough to fit around family life",
    body: "Everything is online and in the evenings, so you can learn from home once the day winds down.",
  },
  {
    label: "First-time job seekers",
    headline: "No formal work experience yet",
    body: "Build a portfolio of real projects, then get interview coaching and employer introductions until you sign your first offer.",
  },
] as const;
