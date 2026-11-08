export type Step = { readonly id: string; readonly n: string; readonly label: string; readonly color: string; readonly title: string; readonly body: string };

export const JOURNEY_STEPS: readonly Step[] = [
  { id: "core", n: "01.", label: "Master the Fundamentals", color: "var(--j-accent)", title: "Learn the Core", body: "Dive into expert-led live classes. Build a strong foundation in your chosen track through practical, hands-on projects." },
  { id: "build", n: "02.", label: "Build with Mentors", color: "var(--j-accent)", title: "Practice and Build", body: "Work on real-world assignments. Get direct feedback from industry mentors and collaborate with your cohort." },
  { id: "launch", n: "03.", label: "Launch Your Career", color: "var(--j-accent)", title: "Ship and Get Certified", body: "Finalize your capstone project, earn your accredited certificate, and leverage our career support to land your first role." },
];
