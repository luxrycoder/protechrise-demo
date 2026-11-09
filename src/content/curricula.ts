// What each track covers, module by module. Static content, like testimonials.ts and home-faq.ts: it changes
// rarely, so it needs no API field.
//
// Entries are added only from content the project owner has approved, because a made-up syllabus would be a
// false promise to applicants. A track with no entry simply gets no "What you'll learn" section (curriculumFor
// returns null), so adding an entry is all it takes to turn it on:
//
//   { trackSlug: "frontend", modules: [{ title: "HTML & CSS foundations", duration: "Weeks 1-2", summary: "..." }, ...] },
//
// `trackSlug` must match the slug the API returns for the track.

// `duration` is free text for when in the 12 weeks the module runs, e.g. "Weeks 1-2".
export type CurriculumModule = { readonly title: string; readonly summary?: string; readonly duration?: string };
export type Curriculum = { readonly trackSlug: string; readonly modules: readonly CurriculumModule[] };

export const CURRICULA: readonly Curriculum[] = [
  {
    trackSlug: "frontend",
    modules: [
      { title: "Internet, HTML and CSS", duration: "Weeks 1-2" },
      { title: "JavaScript", duration: "Weeks 3-5" },
      { title: "Git and package managers", duration: "Week 6" },
      { title: "A framework: React", duration: "Weeks 7-9" },
      { title: "Web APIs and basic testing", duration: "Week 10" },
      { title: "Accessibility and performance", duration: "Week 11" },
      { title: "Deploy a portfolio project", duration: "Week 12" },
    ],
  },
  {
    trackSlug: "backend",
    modules: [
      { title: "JavaScript, Node.js and Git", duration: "Weeks 1-2" },
      { title: "SQL and relational databases", duration: "Weeks 3-4" },
      { title: "Express and building APIs", duration: "Weeks 5-6" },
      { title: "Authentication and basic security", duration: "Week 7" },
      { title: "Testing", duration: "Week 8" },
      { title: "Caching and basic CI/CD", duration: "Week 9" },
      { title: "Deployed API project", duration: "Weeks 10-12" },
    ],
  },
  {
    trackSlug: "cloud",
    modules: [
      { title: "Cloud concepts, with AWS and Google Cloud equivalents", duration: "Weeks 1-2" },
      { title: "Identity and access", duration: "Weeks 3-4" },
      { title: "Compute, networking and storage", duration: "Weeks 5-6" },
      { title: "Databases", duration: "Week 7" },
      { title: "Serverless", duration: "Week 8" },
      { title: "Monitoring and governance", duration: "Week 9" },
      { title: "Deployed cloud project", duration: "Weeks 10-12" },
    ],
  },
  {
    trackSlug: "mobile",
    modules: [
      { title: "Dart basics and your development environment", duration: "Weeks 1-2" },
      { title: "Flutter widgets and layouts", duration: "Weeks 3-4" },
      { title: "Assets, Git and design principles", duration: "Week 5" },
      { title: "State management", duration: "Week 6" },
      { title: "Storing data on the device", duration: "Week 7" },
      { title: "Working with APIs", duration: "Week 8" },
      { title: "Testing and dev tools", duration: "Week 9" },
      { title: "A published app", duration: "Weeks 10-12" },
    ],
  },
  {
    trackSlug: "data",
    modules: [
      { title: "Excel and data basics", duration: "Weeks 1-2" },
      { title: "SQL", duration: "Weeks 3-4" },
      { title: "Python and data libraries", duration: "Weeks 5-6" },
      { title: "Cleaning data", duration: "Week 7" },
      { title: "Descriptive and statistical analysis", duration: "Week 8" },
      { title: "Visualisation with Power BI", duration: "Weeks 9-10" },
      { title: "An analysis project", duration: "Weeks 11-12" },
    ],
  },
  {
    trackSlug: "ai-prompt",
    modules: [
      { title: "How language models work", duration: "Weeks 1-2" },
      { title: "Prompting techniques", duration: "Weeks 3-4" },
      { title: "Output control and structured outputs", duration: "Week 5" },
      { title: "Tuning parameters", duration: "Week 6" },
      { title: "Testing prompts automatically", duration: "Week 7" },
      { title: "Safety and red teaming", duration: "Week 8" },
      { title: "A prompt-based project", duration: "Weeks 9-12" },
    ],
  },
];

export function curriculumFor(slug: string, curricula: readonly Curriculum[] = CURRICULA): Curriculum | null {
  return curricula.find((c) => c.trackSlug === slug) ?? null;
}
