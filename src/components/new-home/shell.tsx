import { Bricolage_Grotesque } from "next/font/google";
import "@/app/new-home/new-home.css";

// The design system's display face (body text is the site's Inter, from the root layout).
const disp = Bricolage_Grotesque({ subsets: ["latin"], axes: ["opsz"], variable: "--font-disp", display: "swap" });

/** Wraps a page in the new design system (everything in new-home.css is scoped under .new-home). */
export function NhShell({ children }: { children: React.ReactNode }) {
  return <div className={`new-home ${disp.variable}`}>{children}</div>;
}
