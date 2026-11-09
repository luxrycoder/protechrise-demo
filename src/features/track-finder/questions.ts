import type { FinderQuestion } from "./types";

// Draft questions (content to review, not final). Only "interest" narrows the list; the other two shape the note
// shown with the results, using facts the site already states (every track starts from the fundamentals and runs
// 3 months, live in the evenings).

export const INTEREST_QUESTION_ID = "interest";

export const QUESTIONS: readonly FinderQuestion[] = [
  {
    id: "experience",
    prompt: "How much experience do you have with tech?",
    options: [
      { value: "none", label: "None yet" },
      { value: "some", label: "Some, I've dabbled" },
      { value: "lots", label: "A lot, I want to go deeper" },
    ],
  },
  {
    id: INTEREST_QUESTION_ID,
    prompt: "What sounds most interesting to you?",
    options: [
      { value: "products", label: "Building and managing products" },
      { value: "code", label: "Writing code" },
      { value: "data", label: "Data and numbers" },
      { value: "design", label: "Design" },
      { value: "security", label: "Security" },
      { value: "marketing", label: "Marketing" },
    ],
  },
  {
    id: "time",
    prompt: "When can you study?",
    options: [
      { value: "evenings", label: "Evenings, around work or school" },
      { value: "full-time", label: "Full-time, I can give it my days too" },
    ],
  },
];
